import "server-only";

import { getSiteUrl } from "@/lib/site-url";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildNewMessageEmail, buildTagScannedEmail } from "./templates";

function getResendConfig(): { apiKey: string; from: string } | null {
  const apiKey =
    process.env.RESEND_KEY?.trim() || process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || "Uli <onboarding@resend.dev>";
  return { apiKey, from };
}

async function sendResendEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
}) {
  const cfg = getResendConfig();
  if (!cfg) {
    console.info(`[email skipped - no RESEND_KEY] ${params.subject}`);
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: cfg.from,
        to: [params.to],
        subject: params.subject,
        text: params.text,
        html: params.html,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error("Resend email failed:", res.status, errBody);
    }
  } catch (err) {
    console.error("Resend email error:", err);
  }
}

async function getOwnerNotificationTarget(
  ownerId: string,
  prefColumn: "email_alerts_enabled" | "scan_alerts_enabled",
): Promise<string | null> {
  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("email_alerts_enabled, scan_alerts_enabled")
    .eq("id", ownerId)
    .maybeSingle();

  if (!profile || !profile[prefColumn]) {
    return null;
  }

  const { data: userData } = await admin.auth.admin.getUserById(ownerId);
  return userData.user?.email ?? null;
}

/**
 * Notify the tag owner by email when a finder sends a message.
 */
export async function notifyOwnerNewMessage(params: {
  ownerId: string;
  itemName: string;
  preview: string;
  conversationId: string;
}) {
  const to = await getOwnerNotificationTarget(
    params.ownerId,
    "email_alerts_enabled",
  );
  if (!to) return;

  const siteUrl = getSiteUrl();
  const chatUrl = `${siteUrl}/c/${params.conversationId}`;
  const settingsUrl = `${siteUrl}/dashboard/settings`;
  const email = buildNewMessageEmail({
    itemName: params.itemName,
    preview: params.preview,
    chatUrl,
    settingsUrl,
  });

  await sendResendEmail({ to, ...email });
}

/**
 * Notify the tag owner by email when their tag is scanned (outside 5-min cooldown).
 */
export async function notifyOwnerTagScanned(params: {
  ownerId: string;
  itemId: string;
  itemName: string;
  city: string | null;
}) {
  const to = await getOwnerNotificationTarget(
    params.ownerId,
    "scan_alerts_enabled",
  );
  if (!to) return;

  const siteUrl = getSiteUrl();
  const itemUrl = `${siteUrl}/dashboard/items/${params.itemId}`;
  const settingsUrl = `${siteUrl}/dashboard/settings`;
  const email = buildTagScannedEmail({
    itemName: params.itemName,
    city: params.city,
    itemUrl,
    settingsUrl,
  });

  await sendResendEmail({ to, ...email });
}
