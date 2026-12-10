import assert from "node:assert/strict";
import test from "node:test";
import { isNewAccount, withAuthToastParam, withWelcomeParam } from "./new-account.ts";

test("isNewAccount returns true for accounts created within 60s", () => {
  const now = Date.parse("2026-12-08T15:00:00.000Z");
  assert.equal(isNewAccount({ created_at: "2026-12-08T14:59:30.000Z" }, now), true);
  assert.equal(isNewAccount({ created_at: "2026-12-08T15:00:02.000Z" }, now), true);
});

test("isNewAccount returns false for older, missing, or invalid timestamps", () => {
  const now = Date.parse("2026-12-08T15:00:00.000Z");
  assert.equal(isNewAccount({ created_at: "2026-12-08T14:58:00.000Z" }, now), false);
  assert.equal(isNewAccount({ created_at: "not-a-date" }, now), false);
  assert.equal(isNewAccount(null, now), false);
  assert.equal(isNewAccount(undefined, now), false);
});

test("withWelcomeParam appends welcome=1 and preserves existing query and hash", () => {
  assert.equal(withWelcomeParam("/dashboard"), "/dashboard?welcome=1");
  assert.equal(withWelcomeParam("/claim/abc?tab=1#top"), "/claim/abc?tab=1&welcome=1#top");
});

test("withAuthToastParam appends welcome=1 for new accounts and signed-in=1 otherwise", () => {
  const now = Date.parse("2026-12-08T15:00:00.000Z");
  assert.equal(
    withAuthToastParam("/dashboard", { created_at: "2026-12-08T14:59:45.000Z" }, now),
    "/dashboard?welcome=1",
  );
  assert.equal(
    withAuthToastParam("/claim/abc?tab=1#top", { created_at: "2026-12-08T14:00:00.000Z" }, now),
    "/claim/abc?tab=1&signed-in=1#top",
  );
});
