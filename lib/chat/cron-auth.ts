import { timingSafeEqual } from "node:crypto";

/**
 * Timing-safe verification of `Authorization: Bearer <CRON_SECRET>`.
 */
export function verifyCronSecret(
  authHeader: string | null,
  expectedSecret: string | undefined,
): boolean {
  const secret = expectedSecret?.trim();
  if (!secret || !authHeader) return false;
  if (!authHeader.startsWith("Bearer ")) return false;

  const provided = authHeader.slice("Bearer ".length);
  const providedBuf = Buffer.from(provided, "utf8");
  const expectedBuf = Buffer.from(secret, "utf8");
  if (providedBuf.length !== expectedBuf.length) return false;

  return timingSafeEqual(providedBuf, expectedBuf);
}
