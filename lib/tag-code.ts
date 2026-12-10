// People type codes off a sticker: drop spaces, dashes and anything else that isn't a code character.
// Case is kept because codes are base62.
export function normalizeTagCode(input: unknown): string {
  return String(input ?? "").replace(/[^0-9A-Za-z]/g, "");
}
