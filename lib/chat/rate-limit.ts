import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

const MAX_CONVERSATIONS_PER_TAG_HOUR = 5;
const MAX_FINDER_MESSAGES_PER_10_MIN = 30;

/**
 * Limit new conversations per tag to 5 per hour to prevent finder form spam.
 */
export async function canStartConversation(tagId: string): Promise<boolean> {
  const admin = createAdminClient();
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  const { count, error } = await admin
    .from("conversations")
    .select("id", { count: "exact", head: true })
    .eq("tag_id", tagId)
    .gte("created_at", since);

  if (error) return true;
  return (count ?? 0) < MAX_CONVERSATIONS_PER_TAG_HOUR;
}

/**
 * Limit finder messages per conversation to 30 per 10 minutes.
 */
export async function canSendFinderMessage(
  conversationId: string,
): Promise<boolean> {
  const admin = createAdminClient();
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();

  const { count, error } = await admin
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("conversation_id", conversationId)
    .eq("sender", "finder")
    .gte("created_at", since);

  if (error) return true;
  return (count ?? 0) < MAX_FINDER_MESSAGES_PER_10_MIN;
}
