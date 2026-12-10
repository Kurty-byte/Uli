import "server-only";

/**
 * Verify a Cloudflare Turnstile token. When TURNSTILE_SECRET_KEY is not
 * configured (e.g., local dev), verification is gracefully bypassed.
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp?: string | null,
): Promise<{ ok: boolean; bypassed?: boolean }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true, bypassed: true };
  }

  const cleaned = token?.trim();
  if (!cleaned) {
    return { ok: false };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: cleaned,
    });
    if (remoteIp) {
      body.set("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      },
    );

    if (!res.ok) return { ok: false };
    const data = (await res.json()) as { success?: boolean };
    return { ok: Boolean(data.success) };
  } catch {
    return { ok: false };
  }
}
