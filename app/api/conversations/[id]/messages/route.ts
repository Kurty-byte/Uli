import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { signStoragePaths } from "@/lib/chat/data";
import {
  isConversationAutoExpired,
  isConversationIdleExpired,
} from "@/lib/chat/expiration";
import { expireConversationIfIdle } from "@/lib/chat/expiration-server";
import {
  finderConversationCookieName,
  tokensMatch,
} from "@/lib/chat/finder-cookie";
import { parseChatMessageInput } from "@/lib/chat/parse";
import { canSendFinderMessage } from "@/lib/chat/rate-limit";
import type { ChatMessageDTO, ChatViewer } from "@/lib/chat/types";
import { notifyOwnerNewMessage } from "@/lib/notifications/email";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const MAX_PHOTO_BYTES = 524_288;

async function resolveConversationAccess(conversationId: string): Promise<{
  viewer: ChatViewer;
  ownerUserId: string | null;
  conv: {
    id: string;
    status: "open" | "returned" | "closed";
    blocked_at: string | null;
    thank_you_note: string | null;
    ownerId: string | null;
    itemName: string;
  };
} | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = createAdminClient();
  const { data: conv } = await admin
    .from("conversations")
    .select(
      `
      id,
      status,
      blocked_at,
      thank_you_note,
      last_message_at,
      finder_token_hash,
      tags!inner ( owner_id ),
      items ( name )
    `,
    )
    .eq("id", conversationId)
    .maybeSingle();

  if (!conv) return null;

  let viewer: ChatViewer | null = null;
  if (user && conv.tags.owner_id === user.id) {
    viewer = "owner";
  } else {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(
      finderConversationCookieName(conversationId),
    )?.value;
    if (rawToken && tokensMatch(rawToken, conv.finder_token_hash)) {
      viewer = "finder";
    }
  }

  if (!viewer) return null;

  let status = conv.status;
  if (
    status === "open" &&
    isConversationIdleExpired({
      status,
      lastMessageAt: conv.last_message_at,
    })
  ) {
    const result = await expireConversationIfIdle(conv.id, {
      status,
      last_message_at: conv.last_message_at,
    });
    if (result.expired) {
      status = "closed";
    }
  }

  return {
    viewer,
    ownerUserId: viewer === "owner" ? (user?.id ?? null) : null,
    conv: {
      id: conv.id,
      status,
      blocked_at: conv.blocked_at,
      thank_you_note: conv.thank_you_note,
      ownerId: conv.tags.owner_id,
      itemName: conv.items?.name ?? "Tagged item",
    },
  };
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const access = await resolveConversationAccess(id);
  if (!access) {
    return NextResponse.json({ error: "Chat not found." }, { status: 404 });
  }

  const afterParam = new URL(request.url).searchParams.get("after");
  const afterId = afterParam ? Number(afterParam) : 0;

  const admin = createAdminClient();
  let query = admin
    .from("messages")
    .select(
      "id, sender, body, photo_path, lat, lng, location_accuracy_m, created_at",
    )
    .eq("conversation_id", id)
    .order("id", { ascending: true });

  if (Number.isFinite(afterId) && afterId > 0) {
    query = query.gt("id", afterId);
  }

  const { data: rows } = await query;
  const photoUrls = await signStoragePaths(
    admin,
    "message-photos",
    (rows ?? []).map((r) => r.photo_path),
  );

  const messages: ChatMessageDTO[] = (rows ?? []).map((m) => ({
    id: m.id,
    sender: m.sender,
    body: m.body,
    photoUrl: m.photo_path ? (photoUrls.get(m.photo_path) ?? null) : null,
    lat: m.lat,
    lng: m.lng,
    locationAccuracyM: m.location_accuracy_m,
    createdAt: m.created_at,
  }));

  return NextResponse.json(
    {
      status: access.conv.status,
      blocked: Boolean(access.conv.blocked_at),
      thankYouNote: access.conv.thank_you_note,
      messages,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const access = await resolveConversationAccess(id);
  if (!access) {
    return NextResponse.json({ error: "Chat not found." }, { status: 404 });
  }

  if (access.conv.status !== "open" || access.conv.blocked_at) {
    const errorMessage = isConversationAutoExpired({
      status: access.conv.status,
      blocked: Boolean(access.conv.blocked_at),
    })
      ? "This chat expired due to inactivity."
      : "This chat is closed.";
    return NextResponse.json({ error: errorMessage }, { status: 403 });
  }

  if (access.viewer === "finder") {
    const allowed = await canSendFinderMessage(id);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many messages sent. Wait a few minutes." },
        { status: 429 },
      );
    }
  }

  const contentType = request.headers.get("content-type") ?? "";
  let rawBody: unknown;
  let rawLat: unknown;
  let rawLng: unknown;
  let rawAccuracy: unknown;
  let photoFile: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    rawBody = form.get("body");
    rawLat = form.get("lat");
    rawLng = form.get("lng");
    rawAccuracy = form.get("locationAccuracyM");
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
  let photoPath: string | null = null;
  if (photoFile) {
    photoPath = `${id}/${crypto.randomUUID()}.webp`;
    const bytes = new Uint8Array(await photoFile.arrayBuffer());
    const { error: uploadError } = await admin.storage
      .from("message-photos")
      .upload(photoPath, bytes, {
        contentType: "image/webp",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: "Couldn't upload your photo. Try again." },
        { status: 500 },
      );
    }
  }

  const { data: inserted, error: insertError } = await admin
    .from("messages")
    .insert({
      conversation_id: id,
      sender: access.viewer,
      sender_user_id: access.viewer === "owner" ? access.ownerUserId : null,
      body: parsed.value.body,
      photo_path: photoPath,
      lat: parsed.value.lat,
      lng: parsed.value.lng,
      location_accuracy_m: parsed.value.locationAccuracyM,
    })
    .select(
      "id, sender, body, photo_path, lat, lng, location_accuracy_m, created_at",
    )
    .single();

  if (insertError || !inserted) {
    if (photoPath) {
      await admin.storage.from("message-photos").remove([photoPath]);
    }
    return NextResponse.json(
      { error: "Couldn't send message. Try again." },
      { status: 500 },
    );
  }

  if (access.viewer === "owner") {
    await admin
      .from("conversations")
      .update({ owner_read_at: inserted.created_at })
      .eq("id", id);
  } else if (access.conv.ownerId) {
    const preview =
      parsed.value.body ??
      (parsed.value.lat !== null ? "Shared location" : "Sent a photo");
    try {
      await notifyOwnerNewMessage({
        ownerId: access.conv.ownerId,
        itemName: access.conv.itemName,
        preview,
        conversationId: id,
      });
    } catch (err) {
      console.error("notifyOwnerNewMessage failed:", err);
    }
  }

  const photoUrls = await signStoragePaths(admin, "message-photos", [
    inserted.photo_path,
  ]);

  const dto: ChatMessageDTO = {
    id: inserted.id,
    sender: inserted.sender,
    body: inserted.body,
    photoUrl: inserted.photo_path
      ? (photoUrls.get(inserted.photo_path) ?? null)
      : null,
    lat: inserted.lat,
    lng: inserted.lng,
    locationAccuracyM: inserted.location_accuracy_m,
    createdAt: inserted.created_at,
  };

  return NextResponse.json(
    { message: dto },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
