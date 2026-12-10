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

/**
 * Resolve the public origin for a server request, respecting reverse-proxy /
 * tunnel `x-forwarded-host` and `x-forwarded-proto` headers when valid.
 */
export function getRequestOrigin(request: {
  url: string;
  headers: Pick<Headers, "get">;
}): string {
  const rawHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const rawProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();

  if (rawHost) {
    const proto = rawProto === "http" || rawProto === "https" ? rawProto : "https";
    const candidate = `${proto}://${rawHost}`;
    if (URL.canParse(candidate)) {
      const parsed = new URL(candidate);
      if (parsed.host === rawHost.toLowerCase()) {
        return parsed.origin;
      }
    }
  }

  return new URL(request.url).origin;
}
