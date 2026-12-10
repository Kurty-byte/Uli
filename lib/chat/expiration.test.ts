import assert from "node:assert/strict";
import test from "node:test";
import { verifyCronSecret } from "./cron-auth.ts";
import {
  CHAT_IDLE_EXPIRY_DAYS,
  CHAT_IDLE_EXPIRY_MS,
  CHAT_RETENTION_DAYS,
  CHAT_RETENTION_MS,
  getIdleExpiryCutoff,
  getPurgeCutoff,
  isConversationAutoExpired,
  isConversationIdleExpired,
} from "./expiration.ts";

test("cutoff helpers subtract exact idle and retention windows", () => {
  const now = new Date("2026-12-10T12:00:00.000Z");

  assert.equal(CHAT_IDLE_EXPIRY_DAYS, 30);
  assert.equal(CHAT_RETENTION_DAYS, 90);
  assert.equal(
    getIdleExpiryCutoff(now).toISOString(),
    new Date(now.getTime() - CHAT_IDLE_EXPIRY_MS).toISOString(),
  );
  assert.equal(
    getPurgeCutoff(now).toISOString(),
    new Date(now.getTime() - CHAT_RETENTION_MS).toISOString(),
  );
});

test("isConversationIdleExpired checks 30-day boundary for open threads only", () => {
  const now = new Date("2026-12-10T12:00:00.000Z");
  const exactCutoff = new Date(now.getTime() - CHAT_IDLE_EXPIRY_MS).toISOString();
  const justBeforeExpiry = new Date(
    now.getTime() - CHAT_IDLE_EXPIRY_MS + 60_000,
  ).toISOString();
  const wellPastExpiry = new Date(
    now.getTime() - CHAT_IDLE_EXPIRY_MS - 86_400_000,
  ).toISOString();

  assert.equal(
    isConversationIdleExpired(
      { status: "open", lastMessageAt: justBeforeExpiry },
      now,
    ),
    false,
  );
  assert.equal(
    isConversationIdleExpired(
      { status: "open", lastMessageAt: exactCutoff },
      now,
    ),
    true,
  );
  assert.equal(
    isConversationIdleExpired(
      { status: "open", lastMessageAt: wellPastExpiry },
      now,
    ),
    true,
  );
  assert.equal(
    isConversationIdleExpired(
      { status: "returned", lastMessageAt: wellPastExpiry },
      now,
    ),
    false,
  );
  assert.equal(
    isConversationIdleExpired(
      { status: "closed", lastMessageAt: wellPastExpiry },
      now,
    ),
    false,
  );
  assert.equal(
    isConversationIdleExpired(
      { status: "open", lastMessageAt: "not-a-date" },
      now,
    ),
    false,
  );
});

test("isConversationAutoExpired distinguishes expired from blocked/open/returned", () => {
  assert.equal(
    isConversationAutoExpired({ status: "closed", blocked: false }),
    true,
  );
  assert.equal(
    isConversationAutoExpired({ status: "closed", blocked: true }),
    false,
  );
  assert.equal(
    isConversationAutoExpired({ status: "open", blocked: false }),
    false,
  );
  assert.equal(
    isConversationAutoExpired({ status: "returned", blocked: false }),
    false,
  );
});

test("verifyCronSecret performs strict Bearer token verification", () => {
  assert.equal(verifyCronSecret("Bearer super-secret", "super-secret"), true);
  assert.equal(verifyCronSecret("Bearer wrong-secret", "super-secret"), false);
  assert.equal(verifyCronSecret("super-secret", "super-secret"), false);
  assert.equal(verifyCronSecret("Bearer short", "super-secret"), false);
  assert.equal(verifyCronSecret(null, "super-secret"), false);
  assert.equal(verifyCronSecret("Bearer ", ""), false);
  assert.equal(verifyCronSecret("Bearer anything", undefined), false);
});
