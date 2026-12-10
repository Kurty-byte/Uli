import assert from "node:assert/strict";
import test from "node:test";
import {
  finderConversationCookieName,
  finderTagCookieName,
  generateFinderToken,
  hashFinderToken,
  hashUserAgent,
  tokensMatch,
} from "./finder-cookie.ts";

test("generateFinderToken produces 64 hex chars and matches hash", () => {
  const token = generateFinderToken();
  assert.match(token, /^[0-9a-f]{64}$/);

  const stored = hashFinderToken(token);
  assert.match(stored, /^\\x[0-9a-f]{64}$/);
  assert.equal(tokensMatch(token, stored), true);
  assert.equal(tokensMatch(`${token.slice(0, -1)}0`, stored), false);
  assert.equal(tokensMatch("short", stored), false);
});

test("hashUserAgent handles null and non-empty values", () => {
  assert.equal(hashUserAgent(null), null);
  assert.equal(hashUserAgent("   "), null);
  assert.match(hashUserAgent("Mozilla/5.0")!, /^\\x[0-9a-f]{64}$/);
});

test("cookie names follow expected prefixes", () => {
  assert.equal(finderConversationCookieName("abc"), "uli_fc_abc");
  assert.equal(finderTagCookieName("k7QmX2pAz9"), "uli_ft_k7QmX2pAz9");
});
