import test from "node:test";
import assert from "node:assert/strict";
import { normalizeTagCode } from "./tag-code.ts";

test("strips spaces and dashes, keeps case", () => {
  assert.equal(normalizeTagCode(" k7Qm-X2pA z9 "), "k7QmX2pAz9");
});

test("drops path and query characters", () => {
  assert.equal(normalizeTagCode("../dashboard?x=1"), "dashboardx1");
  assert.equal(normalizeTagCode(null), "");
});
