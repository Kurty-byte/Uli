import test from "node:test";
import assert from "node:assert/strict";
import { parseDisplayName, parseEmail } from "./parse.ts";

test("trims and accepts", () => {
  assert.deepEqual(parseDisplayName("  Mika "), { ok: true, value: "Mika" });
});

test("blank becomes null", () => {
  for (const v of ["", "   ", null, undefined]) {
    assert.deepEqual(parseDisplayName(v), { ok: true, value: null });
  }
});

test("80 code points ok, 81 rejected", () => {
  assert.equal(parseDisplayName("😀".repeat(80)).ok, true);
  assert.deepEqual(parseDisplayName("a".repeat(81)), {
    ok: false,
    error: "Use 80 characters or fewer.",
  });
});

test("parseEmail trims and accepts valid emails", () => {
  assert.deepEqual(parseEmail("  mika@example.com ", "other@example.com"), {
    ok: true,
    value: "mika@example.com",
  });
});

test("parseEmail rejects missing @ or invalid format", () => {
  for (const v of ["", "   ", "not-an-email", "a@", "@b.com", "a b@c.com", null]) {
    assert.deepEqual(parseEmail(v), {
      ok: false,
      error: "Enter an email address like you@example.com.",
    });
  }
});

test("parseEmail rejects current email case-insensitively", () => {
  assert.deepEqual(parseEmail(" Mika@Example.com ", "mika@example.com"), {
    ok: false,
    error: "That's already your email.",
  });
});
