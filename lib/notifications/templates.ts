export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function truncatePreview(text: string, maxChars = 280): string {
  const trimmed = text.trim();
  const codePoints = Array.from(trimmed);
  if (codePoints.length <= maxChars) {
    return trimmed;
  }
  return `${codePoints.slice(0, maxChars).join("").trimEnd()}…`;
}

export function sanitizeSubjectSegment(text: string): string {
  return text.replace(/[\r\n\t]+/g, " ").trim();
}

interface EmailLayoutOptions {
  preheader: string;
  heading: string;
  introHtml: string;
  calloutText?: string;
  ctaLabel: string;
  ctaHref: string;
  note: string;
  settingsUrl: string;
}

function renderEmailLayout(opts: EmailLayoutOptions): string {
  const introBottom = opts.calloutText ? "20px" : "24px";
  const calloutRow = opts.calloutText
    ? `
              <tr>
                <td style="padding-bottom:24px;">
                  <div style="padding:14px 18px;background-color:#eef0f3;border:1px solid #e2e6ea;border-radius:10px;font-size:15px;line-height:1.6;color:#1e2329;white-space:pre-wrap;word-break:break-word;">${escapeHtml(opts.calloutText)}</div>
                </td>
              </tr>`
    : "";

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e2329;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(opts.preheader)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#ffffff;">
      <tr>
        <td style="padding:36px 24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;">
            <tr>
              <td style="padding-bottom:24px;font-size:22px;font-weight:700;letter-spacing:-0.02em;color:#4b6a8a;">
                Uli
              </td>
            </tr>
            <tr>
              <td style="padding-bottom:10px;font-size:22px;font-weight:700;line-height:1.3;color:#1e2329;">
                ${escapeHtml(opts.heading)}
              </td>
            </tr>
            <tr>
              <td style="padding-bottom:${introBottom};font-size:15px;line-height:1.6;color:#525b66;">
                ${opts.introHtml}
              </td>
            </tr>${calloutRow}
            <tr>
              <td style="padding-bottom:24px;">
                <a href="${escapeHtml(opts.ctaHref)}" style="display:inline-block;padding:12px 22px;background-color:#4b6a8a;border-radius:8px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">
                  ${escapeHtml(opts.ctaLabel)}
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding-bottom:24px;font-size:13px;line-height:1.5;color:#525b66;">
                ${escapeHtml(opts.note)}
              </td>
            </tr>
            <tr>
              <td style="border-top:1px solid #e2e6ea;padding-top:16px;font-size:12px;line-height:1.5;color:#6b7580;">
                Finders never see your email or name. &middot; <a href="${escapeHtml(opts.settingsUrl)}" style="color:#4b6a8a;text-decoration:underline;">Manage alerts</a> &middot; Uli
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildNewMessageEmail(params: {
  itemName: string;
  preview: string;
  chatUrl: string;
  settingsUrl: string;
}): { subject: string; text: string; html: string } {
  const safeItem = sanitizeSubjectSegment(params.itemName);
  const truncated = truncatePreview(params.preview, 280);

  const subject = `Someone messaged you about ${safeItem}`;
  const text = [
    `A finder wrote about "${params.itemName}":`,
    "",
    `"${truncated}"`,
    "",
    `Reply anonymously: ${params.chatUrl}`,
    "",
    "Reply inside Uli to keep your contact details private.",
    `Manage alerts: ${params.settingsUrl}`,
    "Finders never see your email or name. · Uli",
  ].join("\n");

  const html = renderEmailLayout({
    preheader: `Finder wrote: ${truncated}`,
    heading: `New message about ${params.itemName}`,
    introHtml: `A finder wrote about <strong style="color:#1e2329;">${escapeHtml(params.itemName)}</strong>:`,
    calloutText: truncated,
    ctaLabel: "Reply anonymously",
    ctaHref: params.chatUrl,
    note: "Reply inside Uli to keep your contact details private.",
    settingsUrl: params.settingsUrl,
  });

  return { subject, text, html };
}

export function buildTagScannedEmail(params: {
  itemName: string;
  city: string | null;
  itemUrl: string;
  settingsUrl: string;
}): { subject: string; text: string; html: string } {
  const safeItem = sanitizeSubjectSegment(params.itemName);
  const where = params.city ? ` near ${params.city}` : "";

  const subject = `Your Uli tag for ${safeItem} was scanned`;
  const text = [
    `Someone scanned the Uli tag on "${params.itemName}"${where}.`,
    "",
    `View item: ${params.itemUrl}`,
    "",
    "You'll get another alert if they send a message.",
    `Manage alerts: ${params.settingsUrl}`,
    "Finders never see your email or name. · Uli",
  ].join("\n");

  const html = renderEmailLayout({
    preheader: `Someone scanned the Uli tag on ${safeItem}${where}.`,
    heading: "Your tag was scanned",
    introHtml: `Someone scanned the Uli tag on <strong style="color:#1e2329;">${escapeHtml(params.itemName)}</strong>${escapeHtml(where)}.`,
    ctaLabel: "View item",
    ctaHref: params.itemUrl,
    note: "You'll get another alert if they send a message.",
    settingsUrl: params.settingsUrl,
  });

  return { subject, text, html };
}
