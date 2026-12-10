import { normalizeTagCode } from "./tag-code.ts";

const ULI_VERCEL_HOST_RE = /^uli(?:-[a-z0-9-]+)?\.vercel\.app$/i;
const TAG_PATH_RE = /^\/t\/([^/?#]+)\/?$/;
const PLAIN_CODE_RE = /^[0-9A-Za-z][0-9A-Za-z\s-]{3,31}$/;

function isAllowedUliOrigin(origin: string, allowedOrigins: string[]): boolean {
  if (allowedOrigins.includes(origin)) return true;

  try {
    const parsed = new URL(origin);
    return parsed.protocol === "https:" && ULI_VERCEL_HOST_RE.test(parsed.hostname);
  } catch {
    return false;
  }
}

/**
 * Extract a valid Uli tag code from a decoded QR payload (either an Uli `/t/<code>`
 * URL or a plain tag code). Returns null for unrelated QR codes such as external
 * links, Wi-Fi payloads, or contact/email schemes.
 */
export function extractUliTagCode(
  rawValue: string,
  allowedOrigins: string[] = [],
): string | null {
  const trimmed = rawValue.trim();
  if (!trimmed) return null;

  const normalizedAllowed = allowedOrigins
    .map((value) => {
      try {
        return new URL(value).origin;
      } catch {
        return "";
      }
    })
    .filter(Boolean);

  if (URL.canParse(trimmed)) {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    if (!isAllowedUliOrigin(url.origin, normalizedAllowed)) {
      return null;
    }

    const match = TAG_PATH_RE.exec(url.pathname);
    if (!match) return null;

    const code = normalizeTagCode(match[1]);
    return code.length >= 4 && code.length <= 32 ? code : null;
  }

  // Reject structured non-Uli QR schemes like WIFI:, mailto:, tel:, SMSTO:, geo:
  if (trimmed.includes(":")) {
    return null;
  }

  if (!PLAIN_CODE_RE.test(trimmed)) {
    return null;
  }

  const code = normalizeTagCode(trimmed);
  return code.length >= 4 && code.length <= 32 ? code : null;
}
