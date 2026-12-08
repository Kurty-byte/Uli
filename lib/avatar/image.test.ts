import test from "node:test";
import assert from "node:assert/strict";
import { centerCropRect, checkAvatarFile } from "./image.ts";

test("accepts images up to 15 MB", () => {
  assert.equal(
    checkAvatarFile({ type: "image/jpeg", size: 15 * 1024 * 1024 }),
    null,
  );
});

test("rejects non-images and big files", () => {
  assert.equal(
    checkAvatarFile({ type: "application/pdf", size: 10 }),
    "Use a JPG or PNG photo.",
  );
  assert.equal(
    checkAvatarFile({ type: "image/png", size: 15 * 1024 * 1024 + 1 }),
    "Use a photo under 15 MB.",
  );
});

test("center crop", () => {
  assert.deepEqual(centerCropRect(4000, 3000), {
    sx: 500,
    sy: 0,
    size: 3000,
  });
  assert.deepEqual(centerCropRect(3000, 4001), {
    sx: 0,
    sy: 500,
    size: 3000,
  });
  assert.deepEqual(centerCropRect(256, 256), {
    sx: 0,
    sy: 0,
    size: 256,
  });
});
