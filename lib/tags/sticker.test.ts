import assert from "node:assert/strict";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import {
  buildTagUrl,
  DEFAULT_STICKER_SIZE,
  formatStickerSiteUrl,
  isStickerSize,
  parseStickerSize,
  renderQrPngBuffer,
  renderSingleStickerPdf,
  renderTagSheetPdf,
} from "./sticker.ts";

function makeStickers(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    code: `Code${String(i).padStart(6, "0")}`,
    label: i === 0 ? "Backpack with a very long label" : null,
  }));
}

test("formatStickerSiteUrl trims whitespace and trailing slashes", () => {
  assert.equal(
    formatStickerSiteUrl("  https://uli.velascokvm.me/// "),
    "https://uli.velascokvm.me",
  );
});

test("buildTagUrl normalizes trailing slashes", () => {
  assert.equal(
    buildTagUrl("k7QmX2pAz9", "https://uli.vercel.app/"),
    "https://uli.vercel.app/t/k7QmX2pAz9",
  );
});

test("isStickerSize and parseStickerSize validate and default to medium", () => {
  assert.equal(isStickerSize("s"), true);
  assert.equal(isStickerSize("m"), true);
  assert.equal(isStickerSize("l"), true);
  assert.equal(isStickerSize("xl"), false);
  assert.equal(isStickerSize(null), false);

  assert.equal(parseStickerSize("s"), "s");
  assert.equal(parseStickerSize("l"), "l");
  assert.equal(parseStickerSize("invalid"), DEFAULT_STICKER_SIZE);
  assert.equal(parseStickerSize(undefined), DEFAULT_STICKER_SIZE);
});

test("renderQrPngBuffer outputs a valid PNG", async () => {
  const buf = await renderQrPngBuffer("k7QmX2pAz9", "https://uli.vercel.app");
  // PNG magic bytes: 89 50 4E 47
  assert.equal(buf[0], 0x89);
  assert.equal(buf[1], 0x50);
  assert.equal(buf[2], 0x4e);
  assert.equal(buf[3], 0x47);
});

test("renderTagSheetPdf paginates Small (35/page), Medium (20/page), and Large (12/page)", async () => {
  const s1 = await PDFDocument.load(
    await renderTagSheetPdf(makeStickers(35), "https://uli.vercel.app", "s"),
  );
  assert.equal(s1.getPageCount(), 1);
  const s2 = await PDFDocument.load(
    await renderTagSheetPdf(makeStickers(36), "https://uli.vercel.app", "s"),
  );
  assert.equal(s2.getPageCount(), 2);

  const m1 = await PDFDocument.load(
    await renderTagSheetPdf(makeStickers(20), "https://uli.vercel.app"),
  );
  assert.equal(m1.getPageCount(), 1);
  const m2 = await PDFDocument.load(
    await renderTagSheetPdf(makeStickers(21), "https://uli.vercel.app", "m"),
  );
  assert.equal(m2.getPageCount(), 2);

  const l1 = await PDFDocument.load(
    await renderTagSheetPdf(makeStickers(12), "https://uli.vercel.app", "l"),
  );
  assert.equal(l1.getPageCount(), 1);
  const l2 = await PDFDocument.load(
    await renderTagSheetPdf(makeStickers(13), "https://uli.vercel.app", "l"),
  );
  assert.equal(l2.getPageCount(), 2);
});

test("renderSingleStickerPdf creates a 1-page A4 PDF for all sizes", async () => {
  for (const size of ["s", "m", "l"] as const) {
    const bytes = await renderSingleStickerPdf(
      { code: "k7QmX2pAz9", label: "Backpack" },
      "https://uli.vercel.app",
      size,
    );
    const doc = await PDFDocument.load(bytes);
    assert.equal(doc.getPageCount(), 1);
    const { width, height } = doc.getPage(0).getSize();
    assert.ok(Math.abs(width - 595.28) < 0.1);
    assert.ok(Math.abs(height - 841.89) < 0.1);
  }

  const longUrlBytes = await renderSingleStickerPdf(
    { code: "k7QmX2pAz9", label: "Backpack" },
    "https://my-very-long-custom-subdomain.velascokvm.me/",
    "m",
  );
  const longDoc = await PDFDocument.load(longUrlBytes);
  assert.equal(longDoc.getPageCount(), 1);
});
