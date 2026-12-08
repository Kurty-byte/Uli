export type ParseDisplayNameResult =
  | { ok: true; value: string | null }
  | { ok: false; error: string };

export type ParseEmailResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validate and normalize a profile display name.
 * Blank or whitespace-only values normalize to null; length is measured in
 * Unicode code points to match Postgres char_length().
 */
export function parseDisplayName(input: unknown): ParseDisplayNameResult {
  if (typeof input !== "string") {
    return { ok: true, value: null };
  }

  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return { ok: true, value: null };
  }

  if ([...trimmed].length > 80) {
    return { ok: false, error: "Use 80 characters or fewer." };
  }

  return { ok: true, value: trimmed };
}

/**
 * Validate and normalize an email address for an email-change request.
 */
export function parseEmail(
  input: unknown,
  currentEmail?: string,
): ParseEmailResult {
  if (typeof input !== "string") {
    return { ok: false, error: "Enter an email address like you@example.com." };
  }

  const trimmed = input.trim();
  if (!EMAIL_RE.test(trimmed)) {
    return { ok: false, error: "Enter an email address like you@example.com." };
  }

  if (
    currentEmail &&
    trimmed.toLowerCase() === currentEmail.trim().toLowerCase()
  ) {
    return { ok: false, error: "That's already your email." };
  }

  return { ok: true, value: trimmed };
}
