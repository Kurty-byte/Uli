import { NextResponse } from "next/server";
import {
  finderCookieOptions,
  finderConversationCookieName,
  finderTagCookieName,
  generateFinderToken,
  hashFinderToken,
} from "@/lib/chat/finder-cookie";
import { parseChatMessageInput } from "@/lib/chat/parse";
import { canStartConversation } from "@/lib/chat/rate-limit";
import { notifyOwnerNewMessage } from "@/lib/notifications/email";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { createAdminClient } from "@/lib/supabase/admin";

const MAX_PHOTO_BYTES = 524_288;

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const contentType = request.headers.get("content-type") ?? "";

  let rawBody: unknown;
  let rawLat: unknown;
  let rawLng: unknown;
  let rawAccuracy: unknown;
  let turnstileToken: string | null = null;
  let photoFile: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    rawBody = form.get("body");
    rawLat = form.get("lat");
    rawLng = form.get("lng");
    rawAccuracy = form.get("locationAccuracyM");
    const ts = form.get("turnstileToken");
    turnstileToken = typeof ts === "string" ? ts : null;
    const file = form.get("photo");
    if (file instanceof File && file.size > 0) {
      photoFile = file;
    }
  } else {
    const json = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!json) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }
    rawBody = json.body;
    rawLat = json.lat;
    rawLng = json.lng;
    rawAccuracy = json.locationAccuracyM;
    turnstileToken =
      typeof json.turnstileToken === "string" ? json.turnstileToken : null;
  }

  const remoteIp =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    null;

  const tsCheck = await verifyTurnstileToken(turnstileToken, remoteIp);
  if (!tsCheck.ok) {
    return NextResponse.json(
      { error: "Please complete the verification check and try again." },
      { status: 400 },
    );
  }

  if (photoFile) {
    if (photoFile.type !== "image/webp") {
      return NextResponse.json(
        { error: "Photos must be WebP images." },
        { status: 400 },
      );
    }
    if (photoFile.size > MAX_PHOTO_BYTES) {
      return NextResponse.json(
        { error: "Photo is too large." },
        { status: 400 },
      );
    }
  }

  const parsed = parseChatMessageInput({
    body: rawBody,
    lat: rawLat,
    lng: rawLng,
    locationAccuracyM: rawAccuracy,
    hasPhoto: Boolean(photoFile),
  });
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: tag } = await admin
    .from("tags")
    .select("id, code, status, owner_id, item_id, items ( id, name, lost_at )")
    .eq("code", code)
    .maybeSingle();

  if (!tag || tag.status !== "active" || !tag.items || !tag.owner_id) {
    return NextResponse.json(
      { error: "This tag is not active right now." },
      { status: 404 },
    );
  }

  if (!tag.items.lost_at) {
    return NextResponse.json(
      { error: "This item hasn't been reported as lost." },
      { status: 403 },
    );
  }

  const allowed = await canStartConversation(tag.id);
  if (!allowed) {
    return NextResponse.json(
      { error: "Too many messages sent for this tag. Try again later." },
      { status: 429 },
    );
  }

  const rawToken = generateFinderToken();
  const tokenHash = hashFinderToken(rawToken);

  const { data: conv, error: convError } = await admin
    .from("conversations")
    .insert({
      tag_id: tag.id,
      item_id: tag.items.id,
      finder_token_hash: tokenHash,
    })
    .select("id")
    .single();

  if (convError || !conv) {
    return NextResponse.json(
      { error: "Couldn't start the chat. Try again." },
      { status: 500 },
    );
  }

  let photoPath: string | null = null;
  if (photoFile) {
    photoPath = `${conv.id}/${crypto.randomUUID()}.webp`;
    const bytes = new Uint8Array(await photoFile.arrayBuffer());
    const { error: uploadError } = await admin.storage
      .from("message-photos")
      .upload(photoPath, bytes, {
        contentType: "image/webp",
        upsert: false,
      });

    if (uploadError) {
      await admin.from("conversations").delete().eq("id", conv.id);
      return NextResponse.json(
        { error: "Couldn't upload your photo. Try again." },
        { status: 500 },
      );
    }
  }

  const { error: msgError } = await admin.from("messages").insert({
    conversation_id: conv.id,
    sender: "finder",
    body: parsed.value.body,
    photo_path: photoPath,
    lat: parsed.value.lat,
    lng: parsed.value.lng,
    location_accuracy_m: parsed.value.locationAccuracyM,
  });

  if (msgError) {
    if (photoPath) {
      await admin.storage.from("message-photos").remove([photoPath]);
    }
    await admin.from("conversations").delete().eq("id", conv.id);
    return NextResponse.json(
      { error: "Couldn't send your message. Try again." },
      { status: 500 },
    );
  }

  const preview =
    parsed.value.body ??
    (parsed.value.lat !== null ? "Shared location" : "Sent a photo");

  try {
    await notifyOwnerNewMessage({
      ownerId: tag.owner_id,
      itemName: tag.items.name,
      preview,
      conversationId: conv.id,
    });
  } catch (err) {
    console.error("notifyOwnerNewMessage failed:", err);
  }

  const res = NextResponse.json(
    { conversationId: conv.id },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
  res.cookies.set(
    finderConversationCookieName(conv.id),
    rawToken,
    finderCookieOptions("/"),
  );
  res.cookies.set(
    finderTagCookieName(tag.code),
    conv.id,
    finderCookieOptions(`/t/${tag.code}`),
  );
  return res;
}
