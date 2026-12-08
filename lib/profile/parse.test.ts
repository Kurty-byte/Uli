import test from "node:test";
import assert from "node:assert/strict";
import { parseDisplayName } from "./parse.ts";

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
