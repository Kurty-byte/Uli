export const DEMO_COOKIE = "uli-demo";

// Only same-site paths: blocks open redirects like "//evil.com" or "https://…".
export function safeNext(value: unknown) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
    ? next
    : "/dashboard";
}
