const NEW_ACCOUNT_WINDOW_MS = 60_000;
const CLOCK_SKEW_MS = 5_000;

/**
 * Return true when the Supabase Auth user was created within the last minute,
 * distinguishing brand-new signups from returning sign-ins.
 */
export function isNewAccount(
  user: { created_at?: string } | null | undefined,
  now = Date.now(),
): boolean {
  if (!user?.created_at) return false;
  const createdAt = Date.parse(user.created_at);
  if (Number.isNaN(createdAt)) return false;
  const ageMs = now - createdAt;
  return ageMs >= -CLOCK_SKEW_MS && ageMs < NEW_ACCOUNT_WINDOW_MS;
}

/**
 * Append `welcome=1` to a same-site redirect path while preserving any query or hash.
 */
export function withWelcomeParam(next: string): string {
  const url = new URL(next, "http://local");
  url.searchParams.set("welcome", "1");
  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * Append `welcome=1` for brand-new accounts or `signed-in=1` for returning sign-ins.
 */
export function withAuthToastParam(
  next: string,
  user: { created_at?: string } | null | undefined,
  now = Date.now(),
): string {
  const url = new URL(next, "http://local");
  url.searchParams.set(isNewAccount(user, now) ? "welcome" : "signed-in", "1");
  return `${url.pathname}${url.search}${url.hash}`;
}
