import QRCode from "qrcode";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import {
  DEFAULT_STICKER_SIZE,
  getStickerSizeSpec,
  isStickerSize,
  mmToPt,
  parseStickerSize,
  STICKER_SIZES,
  type StickerSizeId,
  type StickerSizeSpec,
} from "./sticker-sizes.ts";

export {
  DEFAULT_STICKER_SIZE,
  getStickerSizeSpec,
  isStickerSize,
  parseStickerSize,
  STICKER_SIZES,
  type StickerSizeId,
  type StickerSizeSpec,
};

export type PrintableSticker = {
  code: string;
  label: string | null;
};

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

/**
 * Format the site URL printed at the top of each sticker.
 */
export function formatStickerSiteUrl(siteUrl: string): string {
  return siteUrl.trim().replace(/\/+$/, "");
}

/**
 * Build the public scan URL encoded inside each QR sticker.
 */
export function buildTagUrl(code: string, siteUrl: string): string {
  const origin = formatStickerSiteUrl(siteUrl);
  return `${origin}/t/${code}`;
}

/**
 * Generate a crisp black-on-white QR PNG buffer (level Q, 4-module quiet zone).
 */
export async function renderQrPngBuffer(
  code: string,
  siteUrl: string,
): Promise<Buffer> {
  return QRCode.toBuffer(buildTagUrl(code, siteUrl), {
    type: "png",
    errorCorrectionLevel: "Q",
    margin: 4,
    width: 600,
    color: {
      dark: "#000000",
      light: "#ffffff",
    },
  });
}

function truncateToWidth(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string {
  const trimmed = text.trim();
  if (font.widthOfTextAtSize(trimmed, fontSize) <= maxWidth) return trimmed;
  const chars = [...trimmed];
  while (chars.length > 1) {
    chars.pop();
    const candidate = `${chars.join("").trimEnd()}…`;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      return candidate;
    }
  }
  return "…";
}

function drawScaleFooter(
  page: PDFPage,
  sansFont: PDFFont,
  spec: StickerSizeSpec,
) {
  const text = `Print at 100% (Actual size) · A4 · ${spec.label} (${spec.sizeMm} × ${spec.sizeMm} mm)`;
  const fontSize = 7.5;
  const textWidth = sansFont.widthOfTextAtSize(text, fontSize);
  page.drawText(text, {
    x: (A4_WIDTH - textWidth) / 2,
    y: 18,
    size: fontSize,
    font: sansFont,
    color: rgb(0.45, 0.45, 0.48),
  });
}

/**
 * Draw one square sticker card inside its dashed cut box, plus a subtle
 * helper label outside the top cut line so scissors trim it away.
 */
async function drawStickerCard(params: {
  pdf: PDFDocument;
  page: PDFPage;
  sticker: PrintableSticker;
  siteUrl: string;
  x: number;
  y: number;
  spec: StickerSizeSpec;
  monoFont: PDFFont;
  sansFont: PDFFont;
}) {
  const { pdf, page, sticker, siteUrl, x, y, spec, monoFont, sansFont } =
    params;

  const cardSize = mmToPt(spec.sizeMm);
  const helperFontSize = spec.id === "s" ? 6.5 : spec.id === "m" ? 7.5 : 8;
  const helperOffset = spec.id === "s" ? 3.5 : spec.id === "m" ? 4 : 5;

  // Helper label outside the top cut line (trimmed off when cutting)
  const helper = truncateToWidth(
    sticker.label || "Spare sticker",
    sansFont,
    helperFontSize,
    cardSize - 2,
  );
  page.drawText(helper, {
    x: x + 1,
    y: y + cardSize + helperOffset,
    size: helperFontSize,
    font: sansFont,
    color: rgb(0.45, 0.45, 0.48),
  });

  // White sticker card with dashed scissor cut line
  page.drawRectangle({
    x,
    y,
    width: cardSize,
    height: cardSize,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.65, 0.65, 0.68),
    borderWidth: 0.75,
    borderDashArray: [4, 3],
  });

  const qrPngBytes = await renderQrPngBuffer(sticker.code, siteUrl);
  const qrImage = await pdf.embedPng(qrPngBytes);

  if (spec.compact) {
    const topReserve = 3;
    const bottomReserve = 20;
    const qrSize = cardSize - topReserve - bottomReserve;
    const qrX = x + (cardSize - qrSize) / 2;
    const qrY = y + bottomReserve;

    page.drawImage(qrImage, {
      x: qrX,
      y: qrY,
      width: qrSize,
      height: qrSize,
    });

    const codeSize = 8;
    const codeWidth = monoFont.widthOfTextAtSize(sticker.code, codeSize);
    page.drawText(sticker.code, {
      x: x + (cardSize - codeWidth) / 2,
      y: y + 11.5,
      size: codeSize,
      font: monoFont,
      color: rgb(0.08, 0.08, 0.1),
    });

    const caption = "Scan · uli";
    const captionSize = 5.5;
    const captionWidth = sansFont.widthOfTextAtSize(caption, captionSize);
    page.drawText(caption, {
      x: x + (cardSize - captionWidth) / 2,
      y: y + 3.5,
      size: captionSize,
      font: sansFont,
      color: rgb(0.35, 0.35, 0.38),
    });
    return;
  }

  // Full layout (Medium 40 mm & Large 55 mm)
  const isMedium = spec.id === "m";
  const urlText = formatStickerSiteUrl(siteUrl);
  let urlSize = isMedium ? 6.5 : 7.5;
  const minUrlSize = isMedium ? 4.5 : 5.5;
  const urlMaxWidth = cardSize - (isMedium ? 10 : 12);
  while (
    urlSize > minUrlSize &&
    sansFont.widthOfTextAtSize(urlText, urlSize) > urlMaxWidth
  ) {
    urlSize -= 0.5;
  }
  const urlWidth = sansFont.widthOfTextAtSize(urlText, urlSize);
  page.drawText(urlText, {
    x: x + (cardSize - urlWidth) / 2,
    y: y + cardSize - (isMedium ? 10.5 : 14),
    size: urlSize,
    font: sansFont,
    color: rgb(0.25, 0.25, 0.28),
  });

  const topReserve = isMedium ? 13 : 17;
  const bottomReserve = isMedium ? 23 : 29;
  const qrSize = cardSize - topReserve - bottomReserve;
  const qrX = x + (cardSize - qrSize) / 2;
  const qrY = y + bottomReserve;

  page.drawImage(qrImage, {
    x: qrX,
    y: qrY,
    width: qrSize,
    height: qrSize,
  });

  const codeSize = isMedium ? 9 : 11;
  const codeWidth = monoFont.widthOfTextAtSize(sticker.code, codeSize);
  page.drawText(sticker.code, {
    x: x + (cardSize - codeWidth) / 2,
    y: y + (isMedium ? 13.5 : 17),
    size: codeSize,
    font: monoFont,
    color: rgb(0.08, 0.08, 0.1),
  });

  const caption = "Scan to return · uli";
  const captionSize = isMedium ? 6.5 : 8;
  const captionWidth = sansFont.widthOfTextAtSize(caption, captionSize);
  page.drawText(caption, {
    x: x + (cardSize - captionWidth) / 2,
    y: y + (isMedium ? 5 : 6.5),
    size: captionSize,
    font: sansFont,
    color: rgb(0.35, 0.35, 0.38),
  });
}

/**
 * Render an A4 PDF sticker sheet at the chosen physical size.
 */
export async function renderTagSheetPdf(
  stickers: PrintableSticker[],
  siteUrl: string,
  size: StickerSizeId = DEFAULT_STICKER_SIZE,
): Promise<Uint8Array> {
  const spec = getStickerSizeSpec(size);
  const pdf = await PDFDocument.create();
  const monoFont = await pdf.embedFont(StandardFonts.CourierBold);
  const sansFont = await pdf.embedFont(StandardFonts.Helvetica);

  const cardSize = mmToPt(spec.sizeMm);
  const gapX = mmToPt(spec.gapXMm);
  const gapY = mmToPt(spec.gapYMm);

  const gridW = spec.cols * cardSize + (spec.cols - 1) * gapX;
  const gridH = spec.rows * cardSize + (spec.rows - 1) * gapY;
  const startX = (A4_WIDTH - gridW) / 2;
  const footerReserve = 34;
  const startTopY =
    A4_HEIGHT - Math.max(36, (A4_HEIGHT - footerReserve - gridH) / 2);

  for (let i = 0; i < stickers.length; i += spec.perSheet) {
    const page = pdf.addPage([A4_WIDTH, A4_HEIGHT]);
    const slice = stickers.slice(i, i + spec.perSheet);

    for (let idx = 0; idx < slice.length; idx++) {
      const col = idx % spec.cols;
      const row = Math.floor(idx / spec.cols);
      const x = startX + col * (cardSize + gapX);
      const y = startTopY - (row + 1) * cardSize - row * gapY;

      await drawStickerCard({
        pdf,
        page,
        sticker: slice[idx],
        siteUrl,
        x,
        y,
        spec,
        monoFont,
        sansFont,
      });
    }

    drawScaleFooter(page, sansFont, spec);
  }

  return pdf.save();
}

/**
 * Render a single sticker at exact physical mm on an A4 page so printers
 * do not auto-scale it up.
 */
export async function renderSingleStickerPdf(
  sticker: PrintableSticker,
  siteUrl: string,
  size: StickerSizeId = DEFAULT_STICKER_SIZE,
): Promise<Uint8Array> {
  const spec = getStickerSizeSpec(size);
  const pdf = await PDFDocument.create();
  const monoFont = await pdf.embedFont(StandardFonts.CourierBold);
  const sansFont = await pdf.embedFont(StandardFonts.Helvetica);

  const cardSize = mmToPt(spec.sizeMm);
  const page = pdf.addPage([A4_WIDTH, A4_HEIGHT]);

  await drawStickerCard({
    pdf,
    page,
    sticker,
    siteUrl,
    x: (A4_WIDTH - cardSize) / 2,
    y: A4_HEIGHT - mmToPt(22) - cardSize,
    spec,
    monoFont,
    sansFont,
  });

  drawScaleFooter(page, sansFont, spec);

  return pdf.save();
}
