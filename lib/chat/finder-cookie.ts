import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const NINETY_DAYS_SECONDS = 90 * 24 * 60 * 60;

/**
 * Generate a 32-byte random finder token encoded as 64 lowercase hex characters.
 */
export function generateFinderToken(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Hash a raw token or user-agent string to Postgres bytea hex format (`\x...`).
 */
export function sha256Bytea(value: string): string {
  const hex = createHash("sha256").update(value, "utf8").digest("hex");
  return `\\x${hex}`;
}

export function hashFinderToken(rawToken: string): string {
  return sha256Bytea(rawToken);
}

export function hashUserAgent(userAgent: string | null): string | null {
  const trimmed = userAgent?.trim();
  if (!trimmed) return null;
  return sha256Bytea(trimmed);
}

/**
 * Timing-safe comparison between a raw finder token and the stored Postgres bytea hash.
 */
export function tokensMatch(rawToken: string, storedBytea: string): boolean {
  if (!rawToken || !storedBytea) return false;
  const expectedHex = createHash("sha256")
    .update(rawToken, "utf8")
    .digest("hex");
  const normalized = storedBytea.startsWith("\\x")
    ? storedBytea.slice(2).toLowerCase()
    : storedBytea.toLowerCase();

  if (expectedHex.length !== normalized.length) return false;
  if (!/^[0-9a-f]{64}$/.test(normalized)) return false;

  return timingSafeEqual(
    Buffer.from(expectedHex, "hex"),
    Buffer.from(normalized, "hex"),
  );
}

export function finderConversationCookieName(conversationId: string): string {
  return `uli_fc_${conversationId}`;
}

export function finderTagCookieName(tagCode: string): string {
  return `uli_ft_${tagCode}`;
}

export function finderCookieOptions(path: string) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path,
    maxAge: NINETY_DAYS_SECONDS,
  };
}
