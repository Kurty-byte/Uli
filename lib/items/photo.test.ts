import assert from "node:assert/strict";
import test from "node:test";
import { checkItemPhotoFile, computeScaledDimensions } from "./photo.ts";

test("checkItemPhotoFile accepts images up to 15 MB", () => {
  assert.equal(
    checkItemPhotoFile({ type: "image/jpeg", size: 15 * 1024 * 1024 }),
    null,
  );
  assert.equal(checkItemPhotoFile({ type: "image/webp", size: 1024 }), null);
});

test("checkItemPhotoFile rejects non-images and oversized files", () => {
  assert.ok(checkItemPhotoFile({ type: "application/pdf", size: 100 }));
  assert.ok(
    checkItemPhotoFile({ type: "image/png", size: 15 * 1024 * 1024 + 1 }),
  );
});

test("computeScaledDimensions preserves aspect ratio without upscaling", () => {
  assert.deepEqual(computeScaledDimensions(400, 300), {
    width: 400,
    height: 300,
  });
  assert.deepEqual(computeScaledDimensions(1600, 1200), {
    width: 800,
    height: 600,
  });
  assert.deepEqual(computeScaledDimensions(900, 1800), {
    width: 400,
    height: 800,
  });
});
