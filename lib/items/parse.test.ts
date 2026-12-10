import assert from "node:assert/strict";
import test from "node:test";
import { isValidItemPhotoPath, parseItemInput } from "./parse.ts";

test("parseItemInput trims and accepts valid fields", () => {
  const res = parseItemInput({
    name: "  Black Jansport backpack  ",
    ownerMessage: "  My school ID is inside.  ",
    rewardNote: "  ₱300  ",
  });
  assert.deepEqual(res, {
    ok: true,
    value: {
      name: "Black Jansport backpack",
      ownerMessage: "My school ID is inside.",
      rewardNote: "₱300",
    },
  });
});

test("parseItemInput converts blank optional fields to null", () => {
  const res = parseItemInput({
    name: "Keys",
    ownerMessage: "   ",
    rewardNote: "",
  });
  assert.deepEqual(res, {
    ok: true,
    value: { name: "Keys", ownerMessage: null, rewardNote: null },
  });
});

test("parseItemInput rejects empty or oversized fields", () => {
  assert.equal(parseItemInput({ name: "   " }).ok, false);
  assert.equal(parseItemInput({ name: "a".repeat(81) }).ok, false);
  assert.equal(
    parseItemInput({ name: "Bag", ownerMessage: "a".repeat(281) }).ok,
    false,
  );
  assert.equal(
    parseItemInput({ name: "Bag", rewardNote: "a".repeat(61) }).ok,
    false,
  );
});

test("isValidItemPhotoPath enforces owner prefix and uuid.webp", () => {
  const uid = "00000000-0000-0000-0000-00000000000a";
  const other = "00000000-0000-0000-0000-00000000000b";
  const file = "11111111-1111-4111-8111-111111111111.webp";

  assert.equal(isValidItemPhotoPath(uid, null), true);
  assert.equal(isValidItemPhotoPath(uid, `${uid}/${file}`), true);
  assert.equal(isValidItemPhotoPath(uid, `${other}/${file}`), false);
  assert.equal(isValidItemPhotoPath(uid, `${uid}/avatar.webp`), false);
  assert.equal(isValidItemPhotoPath(uid, `${uid}/${file.replace(".webp", ".png")}`), false);
});
