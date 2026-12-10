"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { parseThankYouNote } from "./parse";

export type ChatActionResult = { ok: boolean; message: string };

async function getAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;
  return { supabase, userId: user.id };
}

/**
 * Mark a conversation as read by the owner.
 */
export async function markConversationRead(
  conversationId: string,
): Promise<void> {
  const auth = await getAuthenticatedUser();
  if (!auth) return;

  await auth.supabase
    .from("conversations")
    .update({ owner_read_at: new Date().toISOString() })
    .eq("id", conversationId);

  revalidatePath("/dashboard", "layout");
}

/**
 * Mark a conversation as returned, save an optional thank-you note, and clear
 * Lost mode on the linked item.
 */
export async function markConversationReturned(
  conversationId: string,
  thankYouNote?: string | null,
): Promise<ChatActionResult> {
  const parsed = parseThankYouNote(thankYouNote ?? "");
  if (!parsed.ok) {
    return { ok: false, message: parsed.error };
  }

  const auth = await getAuthenticatedUser();
  if (!auth) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }

  const now = new Date().toISOString();
  const { data: conv, error } = await auth.supabase
    .from("conversations")
    .update({
      status: "returned",
      closed_at: now,
      owner_read_at: now,
      thank_you_note: parsed.value,
    })
    .eq("id", conversationId)
    .eq("status", "open")
    .select("item_id")
    .maybeSingle();

  if (error || !conv) {
    return { ok: false, message: "Couldn't mark this item as returned." };
  }

  if (conv.item_id) {
    await auth.supabase
      .from("items")
      .update({ lost_at: null })
      .eq("id", conv.item_id)
      .eq("owner_id", auth.userId);
  }

  revalidatePath("/dashboard", "layout");
  revalidatePath(`/c/${conversationId}`);
  return { ok: true, message: "Marked as returned. Thanks for using Uli!" };
}

/**
 * Report spam and block a finder from sending any more messages in this thread.
 */
export async function reportAndBlockConversation(
  conversationId: string,
): Promise<ChatActionResult> {
  const auth = await getAuthenticatedUser();
  if (!auth) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }

  const now = new Date().toISOString();
  const { data, error } = await auth.supabase
    .from("conversations")
    .update({
      reported_spam_at: now,
      blocked_at: now,
      status: "closed",
      closed_at: now,
      owner_read_at: now,
    })
    .eq("id", conversationId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { ok: false, message: "Couldn't block this chat. Try again." };
  }

  revalidatePath("/dashboard", "layout");
  revalidatePath(`/c/${conversationId}`);
  return { ok: true, message: "Chat blocked and reported." };
}

/**
 * Persist owner alert preferences on `public.profiles`.
 */
export async function updateAlertPreferences(input: {
  emailAlertsEnabled?: boolean;
  scanAlertsEnabled?: boolean;
}): Promise<ChatActionResult> {
  const auth = await getAuthenticatedUser();
  if (!auth) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }

  const patch: {
    email_alerts_enabled?: boolean;
    scan_alerts_enabled?: boolean;
  } = {};
  if (typeof input.emailAlertsEnabled === "boolean") {
    patch.email_alerts_enabled = input.emailAlertsEnabled;
  }
  if (typeof input.scanAlertsEnabled === "boolean") {
    patch.scan_alerts_enabled = input.scanAlertsEnabled;
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update(patch)
    .eq("id", auth.userId);

  if (error) {
    return { ok: false, message: "Couldn't save your alert setting." };
  }

  revalidatePath("/dashboard/settings");
  return { ok: true, message: "Alert setting saved." };
}
