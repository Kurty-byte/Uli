import test from "node:test";
import assert from "node:assert/strict";
import {
  buildNewMessageEmail,
  buildTagScannedEmail,
  escapeHtml,
  truncatePreview,
} from "./templates.ts";

test("escapeHtml escapes &, <, >, \", and '", () => {
  assert.equal(
    escapeHtml(`<a href="x" title='y'>a & b</a>`),
    "&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;a &amp; b&lt;/a&gt;",
  );
});

test("truncatePreview trims whitespace and keeps short strings intact", () => {
  assert.equal(truncatePreview("  Found your keys!  "), "Found your keys!");
});

test("truncatePreview caps strings over 280 chars without splitting emoji", () => {
  const longEmoji = "🔑".repeat(285);
  const result = truncatePreview(longEmoji, 280);
  const codePoints = Array.from(result);
  assert.equal(codePoints.length, 281);
  assert.equal(result.endsWith("…"), true);
  assert.equal(codePoints.slice(0, 280).join(""), "🔑".repeat(280));
});

test("buildNewMessageEmail renders design tokens, preheader, CTA, and Manage alerts link", () => {
  const email = buildNewMessageEmail({
    itemName: "House Keys",
    preview: "Left them at the front desk.",
    chatUrl: "https://uli.example/c/conv-1",
    settingsUrl: "https://uli.example/dashboard/settings",
  });

  assert.equal(email.subject, "Someone messaged you about House Keys");
  assert.match(email.html, /max-width:520px/);
  assert.match(email.html, /#4b6a8a/);
  assert.match(email.html, /#eef0f3/);
  assert.match(email.html, /#e2e6ea/);
  assert.match(email.html, /display:none;max-height:0;overflow:hidden/);
  assert.match(email.html, /Finder wrote: Left them at the front desk\./);
  assert.match(email.html, /New message about House Keys/);
  assert.match(email.html, /href="https:\/\/uli\.example\/c\/conv-1"[^>]*>\s*Reply anonymously\s*<\/a>/);
  assert.match(email.html, /Reply inside Uli to keep your contact details private\./);
  assert.match(email.html, /href="https:\/\/uli\.example\/dashboard\/settings"[^>]*>Manage alerts<\/a>/);

  assert.match(email.text, /A finder wrote about "House Keys":/);
  assert.match(email.text, /"Left them at the front desk\."/);
  assert.match(email.text, /Reply anonymously: https:\/\/uli\.example\/c\/conv-1/);
  assert.match(email.text, /Manage alerts: https:\/\/uli\.example\/dashboard\/settings/);
});

test("buildNewMessageEmail truncates long previews and escapes XSS and subject newlines", () => {
  const longPreview = `${"a".repeat(290)} <script>alert(1)</script>`;
  const email = buildNewMessageEmail({
    itemName: "Bag\r\n<img src=x onerror=alert(1)>",
    preview: longPreview,
    chatUrl: 'https://uli.example/c/1?q="x"',
    settingsUrl: "https://uli.example/dashboard/settings?tab='alerts'",
  });

  assert.equal(email.subject, "Someone messaged you about Bag <img src=x onerror=alert(1)>");
  assert.equal(email.html.includes("<img"), false);
  assert.equal(email.html.includes("<script>"), false);
  assert.match(email.html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(email.html, /href="https:\/\/uli\.example\/c\/1\?q=&quot;x&quot;"/);
  assert.match(email.html, /href="https:\/\/uli\.example\/dashboard\/settings\?tab=&#39;alerts&#39;"/);
  assert.match(email.html, new RegExp(`${"a".repeat(280)}…`));
  assert.match(email.text, new RegExp(`"${"a".repeat(280)}…"`));
});

test("buildTagScannedEmail renders with city and without city", () => {
  const withCity = buildTagScannedEmail({
    itemName: "Backpack",
    city: "Cebu",
    itemUrl: "https://uli.example/dashboard/items/item-1",
    settingsUrl: "https://uli.example/dashboard/settings",
  });

  assert.equal(withCity.subject, "Your Uli tag for Backpack was scanned");
  assert.match(withCity.html, /Your tag was scanned/);
  assert.match(withCity.html, /Someone scanned the Uli tag on <strong[^>]*>Backpack<\/strong> near Cebu\./);
  assert.match(withCity.html, /href="https:\/\/uli\.example\/dashboard\/items\/item-1"[^>]*>\s*View item\s*<\/a>/);
  assert.match(withCity.html, /You&#39;ll get another alert if they send a message\./);
  assert.match(withCity.html, /href="https:\/\/uli\.example\/dashboard\/settings"[^>]*>Manage alerts<\/a>/);
  assert.match(withCity.text, /Someone scanned the Uli tag on "Backpack" near Cebu\./);
  assert.match(withCity.text, /View item: https:\/\/uli\.example\/dashboard\/items\/item-1/);
  assert.match(withCity.text, /Manage alerts: https:\/\/uli\.example\/dashboard\/settings/);

  const withoutCity = buildTagScannedEmail({
    itemName: "Backpack",
    city: null,
    itemUrl: "https://uli.example/dashboard/items/item-1",
    settingsUrl: "https://uli.example/dashboard/settings",
  });

  assert.equal(withoutCity.html.includes(" near "), false);
  assert.equal(withoutCity.text.includes(" near "), false);
  assert.match(withoutCity.text, /Someone scanned the Uli tag on "Backpack"\./);
});

test("buildTagScannedEmail escapes HTML in itemName and city", () => {
  const email = buildTagScannedEmail({
    itemName: "<b>Wallet</b>",
    city: "<script>bad</script>",
    itemUrl: "https://uli.example/dashboard/items/1",
    settingsUrl: "https://uli.example/dashboard/settings",
  });

  assert.equal(email.html.includes("<b>Wallet</b>"), false);
  assert.equal(email.html.includes("<script>bad</script>"), false);
  assert.match(email.html, /&lt;b&gt;Wallet&lt;\/b&gt;/);
  assert.match(email.html, /near &lt;script&gt;bad&lt;\/script&gt;/);
});
