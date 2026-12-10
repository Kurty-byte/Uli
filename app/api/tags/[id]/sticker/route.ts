import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  isStickerSize,
  parseStickerSize,
  renderQrPngBuffer,
  renderSingleStickerPdf,
} from "@/lib/tags/sticker";

function resolveSiteUrl(request: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (envUrl && URL.canParse(envUrl)) return envUrl;
  return new URL(request.url).origin;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Sign in to download this tag." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { id } = await context.params;
  const { data: tag } = await supabase
    .from("tags")
    .select("code, items ( name )")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!tag) {
    return NextResponse.json({ error: "Tag not found." }, { status: 404 });
  }

  const siteUrl = resolveSiteUrl(request);
  const searchParams = new URL(request.url).searchParams;
  const format = searchParams.get("format") ?? "pdf";
  const sizeParam = searchParams.get("size");

  if (sizeParam !== null && !isStickerSize(sizeParam)) {
    return NextResponse.json(
      { error: "Invalid sticker size." },
      { status: 400 },
    );
  }
  const size = parseStickerSize(sizeParam);

  if (format === "png") {
    const pngBuffer = await renderQrPngBuffer(tag.code, siteUrl);
    return new NextResponse(new Uint8Array(pngBuffer), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="uli-tag-${tag.code}.png"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const pdfBytes = await renderSingleStickerPdf(
    { code: tag.code, label: tag.items?.name ?? null },
    siteUrl,
    size,
  );
  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="uli-tag-${tag.code}-${size}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
