/**
 * Return the configured site origin with any trailing slashes stripped.
 * Throws if `NEXT_PUBLIC_SITE_URL` is missing or not a valid URL.
 */
export function getSiteUrl(): string {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ?? "";
  if (!siteUrl || !URL.canParse(siteUrl)) {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid URL.");
  }
  return siteUrl;
}
