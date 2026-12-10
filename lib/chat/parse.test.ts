import assert from "node:assert/strict";
import test from "node:test";
import { parseChatMessageInput, parseThankYouNote } from "./parse.ts";

test("parseChatMessageInput accepts text, location, or photo", () => {
  assert.deepEqual(parseChatMessageInput({ body: "  Found at library  " }), {
    ok: true,
    value: {
      body: "Found at library",
      lat: null,
      lng: null,
      locationAccuracyM: null,
    },
  });

  assert.deepEqual(
    parseChatMessageInput({ lat: "7.86", lng: "125.05", locationAccuracyM: 12 }),
    {
      ok: true,
      value: { body: null, lat: 7.86, lng: 125.05, locationAccuracyM: 12 },
    },
  );

  assert.deepEqual(parseChatMessageInput({ hasPhoto: true }), {
    ok: true,
    value: { body: null, lat: null, lng: null, locationAccuracyM: null },
  });
});

test("parseChatMessageInput rejects empty or invalid payloads", () => {
  assert.equal(parseChatMessageInput({ body: "   " }).ok, false);
  assert.equal(parseChatMessageInput({ body: "a".repeat(2001) }).ok, false);
  assert.equal(parseChatMessageInput({ lat: 7.86 }).ok, false);
  assert.equal(parseChatMessageInput({ lat: 95, lng: 125 }).ok, false);
});

test("parseThankYouNote trims and enforces 500 chars", () => {
  assert.deepEqual(parseThankYouNote("  Salamat!  "), {
    ok: true,
    value: "Salamat!",
  });
  assert.deepEqual(parseThankYouNote("   "), { ok: true, value: null });
  assert.equal(parseThankYouNote("a".repeat(501)).ok, false);
});
