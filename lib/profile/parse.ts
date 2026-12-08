export type ParseDisplayNameResult =
  | { ok: true; value: string | null }
  | { ok: false; error: string };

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
