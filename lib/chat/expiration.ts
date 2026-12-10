export const CHAT_IDLE_EXPIRY_DAYS = 30;
export const CHAT_RETENTION_DAYS = 90;

export const CHAT_IDLE_EXPIRY_MS =
  CHAT_IDLE_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
export const CHAT_RETENTION_MS = CHAT_RETENTION_DAYS * 24 * 60 * 60 * 1000;

export type ExpirationConversationStatus = "open" | "returned" | "closed";

/**
 * Returns the cutoff timestamp before which an `open` conversation is
 * considered idle-expired.
 */
export function getIdleExpiryCutoff(now: Date = new Date()): Date {
  return new Date(now.getTime() - CHAT_IDLE_EXPIRY_MS);
}

/**
 * Returns the cutoff timestamp before which a `closed` or `returned`
 * conversation is eligible for permanent purge.
 */
export function getPurgeCutoff(now: Date = new Date()): Date {
  return new Date(now.getTime() - CHAT_RETENTION_MS);
}

/**
 * True when an open conversation's `lastMessageAt` is at or before the
 * 30-day idle expiry cutoff.
 */
export function isConversationIdleExpired(
  conv: { status: ExpirationConversationStatus; lastMessageAt: string },
  now: Date = new Date(),
): boolean {
  if (conv.status !== "open") return false;
  const lastMessageMs = Date.parse(conv.lastMessageAt);
  if (Number.isNaN(lastMessageMs)) return false;
  return lastMessageMs <= getIdleExpiryCutoff(now).getTime();
}

/**
 * True when a conversation is closed without being blocked (i.e. expired due
 * to inactivity).
 */
export function isConversationAutoExpired(conv: {
  status: ExpirationConversationStatus;
  blocked: boolean;
}): boolean {
  return conv.status === "closed" && !conv.blocked;
}
