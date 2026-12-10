import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  getIdleExpiryCutoff,
  getPurgeCutoff,
  isConversationIdleExpired,
} from "./expiration";
import type { ConversationStatus } from "./types";

const STORAGE_PAGE_SIZE = 100;

export type ChatExpirationSweepResult = {
  ok: boolean;
  autoClosedCount: number;
  purgedConversationsCount: number;
  deletedPhotosCount: number;
  errors: string[];
};

/**
 * Lazily auto-close a single open conversation if its `last_message_at` has
 * passed the 30-day idle cutoff. Uses a conditional update so concurrent new
 * messages or manual closes remain race-safe.
 */
export async function expireConversationIfIdle(
  conversationId: string,
  conv: { status: ConversationStatus; last_message_at: string },
): Promise<{ expired: boolean; closedAt: string | null }> {
  if (
    !isConversationIdleExpired({
      status: conv.status,
      lastMessageAt: conv.last_message_at,
    })
  ) {
    return { expired: false, closedAt: null };
  }

  const admin = createAdminClient();
  const now = new Date();
  const nowIso = now.toISOString();
  const cutoffIso = getIdleExpiryCutoff(now).toISOString();

  const { data, error } = await admin
    .from("conversations")
    .update({ status: "closed", closed_at: nowIso })
    .eq("id", conversationId)
    .eq("status", "open")
    .lte("last_message_at", cutoffIso)
    .select("closed_at")
    .maybeSingle();

  if (data) {
    return { expired: true, closedAt: data.closed_at };
  }

  if (error) {
    console.error("expireConversationIfIdle update failed:", error);
    return { expired: false, closedAt: null };
  }

  // Conditional update matched 0 rows: either a concurrent message arrived or
  // the thread was closed concurrently. Re-read current state to know which.
  const { data: latest } = await admin
    .from("conversations")
    .select("status, closed_at")
    .eq("id", conversationId)
    .maybeSingle();

  if (latest && latest.status !== "open") {
    return {
      expired: latest.status === "closed",
      closedAt: latest.closed_at,
    };
  }

  return { expired: false, closedAt: null };
}

/**
 * Batch-expire idle open conversations by ID (used when loading the owner's
 * inbox). Returns the set of conversation IDs that were closed.
 */
export async function expireIdleConversationsByIds(
  conversationIds: string[],
): Promise<Set<string>> {
  const closedIds = new Set<string>();
  if (conversationIds.length === 0) return closedIds;

  const admin = createAdminClient();
  const now = new Date();
  const nowIso = now.toISOString();
  const cutoffIso = getIdleExpiryCutoff(now).toISOString();

  const { data, error } = await admin
    .from("conversations")
    .update({ status: "closed", closed_at: nowIso })
    .in("id", conversationIds)
    .eq("status", "open")
    .lte("last_message_at", cutoffIso)
    .select("id");

  if (error) {
    console.error("expireIdleConversationsByIds update failed:", error);
    return closedIds;
  }

  for (const row of data ?? []) {
    closedIds.add(row.id);
  }
  return closedIds;
}

async function listConversationPhotoPaths(
  admin: ReturnType<typeof createAdminClient>,
  conversationId: string,
): Promise<{ ok: true; paths: string[] } | { ok: false; error: string }> {
  const paths: string[] = [];
  let offset = 0;

  while (true) {
    const { data: files, error } = await admin.storage
      .from("message-photos")
      .list(conversationId, { limit: STORAGE_PAGE_SIZE, offset });

    if (error) {
      return { ok: false, error: `list(${conversationId}): ${error.message}` };
    }

    const batch = files ?? [];
    for (const file of batch) {
      if (file.name && file.id !== null) {
        paths.push(`${conversationId}/${file.name}`);
      }
    }

    if (batch.length < STORAGE_PAGE_SIZE) break;
    offset += STORAGE_PAGE_SIZE;
  }

  return { ok: true, paths };
}

async function removeStoragePathsInChunks(
  admin: ReturnType<typeof createAdminClient>,
  paths: string[],
): Promise<{ ok: true } | { ok: false; error: string }> {
  for (let i = 0; i < paths.length; i += STORAGE_PAGE_SIZE) {
    const chunk = paths.slice(i, i + STORAGE_PAGE_SIZE);
    const { error } = await admin.storage.from("message-photos").remove(chunk);
    if (error) {
      return { ok: false, error: `remove: ${error.message}` };
    }
  }
  return { ok: true };
}

/**
 * Daily expiration sweep:
 * 1. Auto-close `open` conversations idle for >= 30 days.
 * 2. Permanently purge `closed` / `returned` conversations (and their
 *    `message-photos` objects) that have been closed for >= 90 days.
 */
export async function runChatExpirationSweep(
  now: Date = new Date(),
  batchSize = 100,
): Promise<ChatExpirationSweepResult> {
  const admin = createAdminClient();
  const nowIso = now.toISOString();
  const idleCutoffIso = getIdleExpiryCutoff(now).toISOString();
  const purgeCutoffIso = getPurgeCutoff(now).toISOString();
  const errors: string[] = [];

  // 1. Auto-close idle open conversations.
  let autoClosedCount = 0;
  const { data: closedRows, error: closeError } = await admin
    .from("conversations")
    .update({ status: "closed", closed_at: nowIso })
    .eq("status", "open")
    .lte("last_message_at", idleCutoffIso)
    .select("id");

  if (closeError) {
    console.error("runChatExpirationSweep auto-close failed:", closeError);
    errors.push(`auto-close: ${closeError.message}`);
  } else {
    autoClosedCount = closedRows?.length ?? 0;
  }

  // 2. Purge closed/returned conversations past the 90-day retention window.
  let purgedConversationsCount = 0;
  let deletedPhotosCount = 0;

  const { data: toPurge, error: selectError } = await admin
    .from("conversations")
    .select("id")
    .in("status", ["closed", "returned"])
    .not("closed_at", "is", null)
    .lte("closed_at", purgeCutoffIso)
    .order("closed_at", { ascending: true })
    .limit(batchSize);

  if (selectError) {
    console.error("runChatExpirationSweep select purge failed:", selectError);
    errors.push(`select-purge: ${selectError.message}`);
  } else {
    for (const conv of toPurge ?? []) {
      const listed = await listConversationPhotoPaths(admin, conv.id);
      if (!listed.ok) {
        console.error("runChatExpirationSweep", listed.error);
        errors.push(listed.error);
        continue;
      }

      if (listed.paths.length > 0) {
        const removed = await removeStoragePathsInChunks(admin, listed.paths);
        if (!removed.ok) {
          console.error(
            `runChatExpirationSweep remove(${conv.id}):`,
            removed.error,
          );
          errors.push(`remove(${conv.id}): ${removed.error}`);
          continue;
        }
      }

      const { error: deleteError } = await admin
        .from("conversations")
        .delete()
        .eq("id", conv.id)
        .in("status", ["closed", "returned"])
        .lte("closed_at", purgeCutoffIso);

      if (deleteError) {
        console.error(
          `runChatExpirationSweep delete(${conv.id}) failed:`,
          deleteError,
        );
        errors.push(`delete(${conv.id}): ${deleteError.message}`);
        continue;
      }

      purgedConversationsCount += 1;
      deletedPhotosCount += listed.paths.length;
    }
  }

  return {
    ok: errors.length === 0,
    autoClosedCount,
    purgedConversationsCount,
    deletedPhotosCount,
    errors,
  };
}
