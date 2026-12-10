import { NextResponse } from "next/server";
import { MAX_UNCLAIMED_TAGS } from "@/lib/limits";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  getStickerSizeSpec,
  isStickerSize,
  parseStickerSize,
  renderTagSheetPdf,
  type PrintableSticker,
} from "@/lib/tags/sticker";

function resolveSiteUrl(request: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (envUrl && URL.canParse(envUrl)) return envUrl;
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Sign in to download tag sheets." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const payload = body as {
    mode?: unknown;
    tagIds?: unknown;
    count?: unknown;
    size?: unknown;
  };
  if (payload.size !== undefined && !isStickerSize(payload.size)) {
    return NextResponse.json(
      { error: "Invalid sticker size." },
      { status: 400 },
    );
  }
  const size = parseStickerSize(payload.size);
  const spec = getStickerSizeSpec(size);
  const siteUrl = resolveSiteUrl(request);
  let stickers: PrintableSticker[] = [];

  if (payload.mode === "existing") {
    const tagIds = Array.isArray(payload.tagIds)
      ? payload.tagIds.filter((id): id is string => typeof id === "string")
      : [];

    if (tagIds.length === 0) {
      return NextResponse.json(
        { error: "Select at least one tag to print." },
        { status: 400 },
      );
    }

    const { data: tagRows, error } = await supabase
      .from("tags")
      .select("id, code, items ( name )")
      .eq("owner_id", user.id)
      .in("id", tagIds);

    if (error || !tagRows || tagRows.length === 0) {
      return NextResponse.json(
        { error: "No matching tags found." },
        { status: 404 },
      );
    }

    const byId = new Map(tagRows.map((t) => [t.id, t]));
    stickers = tagIds
      .map((id) => byId.get(id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .map((t) => ({
        code: t.code,
        label: t.items?.name ?? null,
      }));
  } else if (payload.mode === "blank") {
    const count =
      typeof payload.count === "number" ? Math.floor(payload.count) : 0;
    const maxForSheet = Math.min(spec.perSheet, MAX_UNCLAIMED_TAGS);

    if (count < 1 || count > maxForSheet) {
      return NextResponse.json(
        { error: `Choose between 1 and ${maxForSheet} stickers.` },
        { status: 400 },
      );
    }

    const { count: unclaimedCount } = await supabase
      .from("tags")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id)
      .eq("status", "unclaimed");

    const remaining = MAX_UNCLAIMED_TAGS - (unclaimedCount ?? 0);
    if (remaining <= 0) {
      return NextResponse.json(
        {
          error: `You already have ${MAX_UNCLAIMED_TAGS} spare unclaimed stickers. Claim or discard some first.`,
        },
        { status: 409 },
      );
    }
    if (count > remaining) {
      return NextResponse.json(
        {
          error: `You can generate up to ${remaining} more spare sticker${remaining === 1 ? "" : "s"}.`,
        },
        { status: 409 },
      );
    }

    const admin = createAdminClient();
    const inserts = Array.from({ length: count }, () => ({
      owner_id: user.id,
      status: "unclaimed" as const,
    }));

    const { data: created, error: insertError } = await admin
      .from("tags")
      .insert(inserts)
      .select("code");

    if (insertError || !created) {
      if (insertError?.message.toLowerCase().includes("unclaimed tag limit")) {
        return NextResponse.json(
          {
            error: `Spare sticker limit of ${MAX_UNCLAIMED_TAGS} reached.`,
          },
          { status: 409 },
        );
      }
      return NextResponse.json(
        { error: "Couldn't generate spare stickers. Try again." },
        { status: 500 },
      );
    }

    stickers = created.map((t) => ({ code: t.code, label: null }));
  } else {
    return NextResponse.json(
      { error: "Unsupported sheet mode." },
      { status: 400 },
    );
  }

  const pdfBytes = await renderTagSheetPdf(stickers, siteUrl, size);
  const dateStamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="uli-tags-${size}-${dateStamp}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
