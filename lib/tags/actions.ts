"use server";

import { revalidatePath } from "next/cache";
import { MAX_ACTIVE_TAGS } from "@/lib/limits";
import { isValidItemPhotoPath, parseItemInput } from "@/lib/items/parse";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { normalizeTagCode } from "@/lib/tag-code";
import {
  classifyTagForClaim,
  type ClaimLookupResult,
} from "@/lib/tags/claim-lookup";

export type TagActionResult<T = unknown> =
  | ({ ok: true; message: string } & T)
  | { ok: false; message: string };

const LIMIT_REACHED_MESSAGE = `All ${MAX_ACTIVE_TAGS} active tag slots are in use. Disable an unused tag first.`;

async function getAuthContext() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return { supabase, userId: user.id };
}

function isActiveLimitError(message: string | undefined): boolean {
  return Boolean(message && message.toLowerCase().includes("active tag limit"));
}

function revalidateTagPaths(itemId?: string, code?: string) {
  revalidatePath("/dashboard", "layout");
  if (itemId) revalidatePath(`/dashboard/items/${itemId}`);
  if (code) revalidatePath(`/t/${code}`);
}

/**
 * Create a new item and a linked active QR tag (1-to-1).
 */
export async function createTagWithItem(input: {
  name: string;
  ownerMessage?: string | null;
  rewardNote?: string | null;
  photoPath?: string | null;
}): Promise<TagActionResult<{ itemId: string; tagId: string; code: string }>> {
  const parsed = parseItemInput(input);
  if (!parsed.ok) {
    return { ok: false, message: parsed.error };
  }

  const auth = await getAuthContext();
  if (!auth) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }

  const photoPath = input.photoPath ?? null;
  if (!isValidItemPhotoPath(auth.userId, photoPath)) {
    return { ok: false, message: "Invalid item photo." };
  }

  const { count: activeCount } = await auth.supabase
    .from("tags")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", auth.userId)
    .eq("status", "active");

  if ((activeCount ?? 0) >= MAX_ACTIVE_TAGS) {
    return { ok: false, message: LIMIT_REACHED_MESSAGE };
  }

  const { data: item, error: itemError } = await auth.supabase
    .from("items")
    .insert({
      owner_id: auth.userId,
      name: parsed.value.name,
      owner_message: parsed.value.ownerMessage,
      reward_note: parsed.value.rewardNote,
      photo_path: photoPath,
    })
    .select("id")
    .single();

  if (itemError || !item) {
    return { ok: false, message: "Couldn't create the item. Try again." };
  }

  const admin = createAdminClient();
  const { data: tag, error: tagError } = await admin
    .from("tags")
    .insert({
      owner_id: auth.userId,
      status: "active",
      item_id: item.id,
      claimed_at: new Date().toISOString(),
    })
    .select("id, code")
    .single();

  if (tagError || !tag) {
    await auth.supabase.from("items").delete().eq("id", item.id);
    if (isActiveLimitError(tagError?.message)) {
      return { ok: false, message: LIMIT_REACHED_MESSAGE };
    }
    return { ok: false, message: "Couldn't create the tag. Try again." };
  }

  revalidateTagPaths(item.id, tag.code);
  return {
    ok: true,
    message: `${parsed.value.name} is covered.`,
    itemId: item.id,
    tagId: tag.id,
    code: tag.code,
  };
}

/**
 * Update an existing item's details and optionally replace or remove its photo.
 */
export async function updateItem(
  itemId: string,
  input: {
    name: string;
    ownerMessage?: string | null;
    rewardNote?: string | null;
    photoPath?: string | null;
    removePhoto?: boolean;
  },
): Promise<TagActionResult> {
  const parsed = parseItemInput(input);
  if (!parsed.ok) {
    return { ok: false, message: parsed.error };
  }

  const auth = await getAuthContext();
  if (!auth) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }

  const { data: existing, error: fetchError } = await auth.supabase
    .from("items")
    .select("id, photo_path")
    .eq("id", itemId)
    .eq("owner_id", auth.userId)
    .maybeSingle();

  if (fetchError || !existing) {
    return { ok: false, message: "Item not found." };
  }

  let nextPhotoPath = existing.photo_path;
  if (input.removePhoto) {
    nextPhotoPath = null;
  } else if (input.photoPath !== undefined) {
    if (!isValidItemPhotoPath(auth.userId, input.photoPath)) {
      return { ok: false, message: "Invalid item photo." };
    }
    nextPhotoPath = input.photoPath;
  }

  const { error: updateError } = await auth.supabase
    .from("items")
    .update({
      name: parsed.value.name,
      owner_message: parsed.value.ownerMessage,
      reward_note: parsed.value.rewardNote,
      photo_path: nextPhotoPath,
    })
    .eq("id", itemId)
    .eq("owner_id", auth.userId);

  if (updateError) {
    return { ok: false, message: "Couldn't save changes. Try again." };
  }

  if (existing.photo_path && existing.photo_path !== nextPhotoPath) {
    await auth.supabase.storage.from("item-photos").remove([existing.photo_path]);
  }

  revalidateTagPaths(itemId);
  return { ok: true, message: "Changes saved." };
}

/**
 * Toggle Lost mode on an item (propagates to all linked tags).
 * When turning Lost mode off on a lost item, also marks any open
 * conversations for that item as returned.
 */
export async function toggleLostMode(
  itemId: string,
  lost: boolean,
): Promise<TagActionResult<{ returnedCount?: number }>> {
  const auth = await getAuthContext();
  if (!auth) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }

  const { data: existing, error: fetchError } = await auth.supabase
    .from("items")
    .select("id, lost_at")
    .eq("id", itemId)
    .eq("owner_id", auth.userId)
    .maybeSingle();

  if (fetchError || !existing) {
    return { ok: false, message: "Item not found." };
  }

  const now = new Date().toISOString();
  const { error } = await auth.supabase
    .from("items")
    .update({ lost_at: lost ? now : null })
    .eq("id", itemId)
    .eq("owner_id", auth.userId);

  if (error) {
    return { ok: false, message: "Couldn't update lost mode. Try again." };
  }

  let returnedCount = 0;
  if (!lost && existing.lost_at !== null) {
    const { data: returnedConvs, error: convError } = await auth.supabase
      .from("conversations")
      .update({
        status: "returned",
        closed_at: now,
        owner_read_at: now,
      })
      .eq("item_id", itemId)
      .eq("status", "open")
      .select("id");

    if (convError) {
      console.error("toggleLostMode mark returned failed:", convError);
    } else if (returnedConvs && returnedConvs.length > 0) {
      returnedCount = returnedConvs.length;
      for (const conv of returnedConvs) {
        revalidatePath(`/c/${conv.id}`);
      }
    }
  }

  const { data: linkedTags } = await auth.supabase
    .from("tags")
    .select("code")
    .eq("item_id", itemId)
    .eq("owner_id", auth.userId);

  revalidateTagPaths(itemId);
  for (const tag of linkedTags ?? []) {
    revalidatePath(`/t/${tag.code}`);
  }

  return {
    ok: true,
    message: lost ? "Lost mode turned on." : "Lost mode turned off.",
    returnedCount,
  };
}

/**
 * Enable or disable a claimed tag, respecting the 15-active-tag cap.
 */
export async function setTagStatus(
  tagId: string,
  status: "active" | "disabled",
): Promise<TagActionResult> {
  const auth = await getAuthContext();
  if (!auth) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }

  const { data, error } = await auth.supabase
    .from("tags")
    .update({ status })
    .eq("id", tagId)
    .eq("owner_id", auth.userId)
    .neq("status", "unclaimed")
    .select("code, item_id")
    .maybeSingle();

  if (error) {
    if (isActiveLimitError(error.message)) {
      return { ok: false, message: LIMIT_REACHED_MESSAGE };
    }
    return { ok: false, message: "Couldn't update tag status. Try again." };
  }

  if (!data) {
    return { ok: false, message: "Tag not found." };
  }

  revalidateTagPaths(data.item_id ?? undefined, data.code);
  return {
    ok: true,
    message: status === "disabled" ? "Tag disabled." : "Tag re-enabled.",
  };
}

/**
 * Move an active or disabled tag to another item owned by the same user.
 */
export async function reassignTag(
  tagId: string,
  targetItemId: string,
): Promise<TagActionResult> {
  const auth = await getAuthContext();
  if (!auth) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }

  const { data, error } = await auth.supabase
    .from("tags")
    .update({ item_id: targetItemId })
    .eq("id", tagId)
    .eq("owner_id", auth.userId)
    .neq("status", "unclaimed")
    .select("code")
    .maybeSingle();

  if (error || !data) {
    return { ok: false, message: "Couldn't reassign this tag. Try again." };
  }

  revalidateTagPaths(targetItemId, data.code);
  return { ok: true, message: "Tag reassigned." };
}

/**
 * Look up a tag by code for the in-app "Scan QR to claim" flow without
 * recording a finder scan or triggering scan notifications.
 */
export async function lookupTagForClaim(
  rawCode: string,
): Promise<ClaimLookupResult> {
  const auth = await getAuthContext();
  if (!auth) {
    return {
      status: "error",
      reason: "unauthenticated",
      message: "Your session ended. Sign in again.",
    };
  }

  const code = normalizeTagCode(rawCode);
  if (code.length < 4 || code.length > 32) {
    return {
      status: "error",
      reason: "invalid-code",
      message: "Enter the code printed under the QR, like k7QmX2pAz9.",
    };
  }

  const admin = createAdminClient();
  const [{ data: tag }, { count: activeCount }] = await Promise.all([
    admin
      .from("tags")
      .select("code, status, owner_id, items ( id, name )")
      .eq("code", code)
      .maybeSingle(),
    auth.supabase
      .from("tags")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", auth.userId)
      .eq("status", "active"),
  ]);

  return classifyTagForClaim({
    userId: auth.userId,
    activeCount: activeCount ?? 0,
    tag,
  });
}

/**
 * Claim an unclaimed tag by creating a new item or linking to an existing item.
 */
export async function claimTag(
  code: string,
  input:
    | {
        mode: "new";
        name: string;
        ownerMessage?: string | null;
        rewardNote?: string | null;
        photoPath?: string | null;
      }
    | { mode: "existing"; itemId: string },
): Promise<TagActionResult<{ itemId: string }>> {
  const auth = await getAuthContext();
  if (!auth) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }

  const admin = createAdminClient();
  const { data: tag } = await admin
    .from("tags")
    .select("id, owner_id, status")
    .eq("code", code)
    .maybeSingle();

  if (!tag) {
    return { ok: false, message: "This tag does not exist." };
  }
  if (tag.status !== "unclaimed") {
    return { ok: false, message: "This tag has already been claimed." };
  }
  if (tag.owner_id && tag.owner_id !== auth.userId) {
    return { ok: false, message: "This tag belongs to another account." };
  }

  const { count: activeCount } = await auth.supabase
    .from("tags")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", auth.userId)
    .eq("status", "active");

  if ((activeCount ?? 0) >= MAX_ACTIVE_TAGS) {
    return { ok: false, message: LIMIT_REACHED_MESSAGE };
  }

  let targetItemId: string;
  let createdNewItem = false;

  if (input.mode === "new") {
    const parsed = parseItemInput(input);
    if (!parsed.ok) {
      return { ok: false, message: parsed.error };
    }
    const photoPath = input.photoPath ?? null;
    if (!isValidItemPhotoPath(auth.userId, photoPath)) {
      return { ok: false, message: "Invalid item photo." };
    }

    const { data: item, error: itemError } = await auth.supabase
      .from("items")
      .insert({
        owner_id: auth.userId,
        name: parsed.value.name,
        owner_message: parsed.value.ownerMessage,
        reward_note: parsed.value.rewardNote,
        photo_path: photoPath,
      })
      .select("id")
      .single();

    if (itemError || !item) {
      return { ok: false, message: "Couldn't create the item. Try again." };
    }
    targetItemId = item.id;
    createdNewItem = true;
  } else {
    const { data: existingItem } = await auth.supabase
      .from("items")
      .select("id")
      .eq("id", input.itemId)
      .eq("owner_id", auth.userId)
      .maybeSingle();

    if (!existingItem) {
      return { ok: false, message: "Selected item not found." };
    }
    targetItemId = existingItem.id;
  }

  const { data: claimed, error: claimError } = await admin
    .from("tags")
    .update({
      owner_id: auth.userId,
      status: "active",
      item_id: targetItemId,
      claimed_at: new Date().toISOString(),
    })
    .eq("id", tag.id)
    .eq("status", "unclaimed")
    .select("id")
    .maybeSingle();

  if (claimError || !claimed) {
    if (createdNewItem) {
      await auth.supabase.from("items").delete().eq("id", targetItemId);
    }
    if (isActiveLimitError(claimError?.message)) {
      return { ok: false, message: LIMIT_REACHED_MESSAGE };
    }
    return { ok: false, message: "Couldn't claim this tag. Try again." };
  }

  revalidateTagPaths(targetItemId, code);
  return {
    ok: true,
    message: `Tag ${code} is now active.`,
    itemId: targetItemId,
  };
}

/**
 * Permanently delete an unclaimed tag owned by the current user.
 */
export async function discardUnclaimedTag(
  tagId: string,
): Promise<TagActionResult> {
  const auth = await getAuthContext();
  if (!auth) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("tags")
    .delete()
    .eq("id", tagId)
    .eq("owner_id", auth.userId)
    .eq("status", "unclaimed")
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { ok: false, message: "Couldn't discard this tag. Try again." };
  }

  revalidateTagPaths();
  return { ok: true, message: "Spare tag discarded." };
}

/**
 * Permanently delete an item, its photo, its linked tags, and any
 * conversations/chat photos attached to those tags.
 */
export async function deleteItem(itemId: string): Promise<TagActionResult> {
  const auth = await getAuthContext();
  if (!auth) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }

  const { data: item, error: fetchError } = await auth.supabase
    .from("items")
    .select("id, name, photo_path")
    .eq("id", itemId)
    .eq("owner_id", auth.userId)
    .maybeSingle();

  if (fetchError || !item) {
    return { ok: false, message: "Item not found." };
  }

  const admin = createAdminClient();
  const { data: linkedTags } = await admin
    .from("tags")
    .select("id, code")
    .eq("item_id", item.id)
    .eq("owner_id", auth.userId);

  const tagIds = (linkedTags ?? []).map((t) => t.id);
  if (tagIds.length > 0) {
    const { data: convs } = await admin
      .from("conversations")
      .select("id")
      .in("tag_id", tagIds);

    for (const conv of convs ?? []) {
      const { data: msgFiles } = await admin.storage
        .from("message-photos")
        .list(conv.id);

      if (msgFiles && msgFiles.length > 0) {
        await admin.storage
          .from("message-photos")
          .remove(msgFiles.map((f) => `${conv.id}/${f.name}`));
      }
    }

    const { error: delTagsError } = await admin
      .from("tags")
      .delete()
      .eq("item_id", item.id)
      .eq("owner_id", auth.userId);

    if (delTagsError) {
      return { ok: false, message: "Couldn't delete linked tags. Try again." };
    }
  }

  const { error: delItemError } = await admin
    .from("items")
    .delete()
    .eq("id", item.id)
    .eq("owner_id", auth.userId);

  if (delItemError) {
    return { ok: false, message: "Couldn't delete this item. Try again." };
  }

  if (item.photo_path) {
    await admin.storage.from("item-photos").remove([item.photo_path]);
  }

  revalidatePath("/dashboard", "layout");
  for (const tag of linkedTags ?? []) {
    revalidatePath(`/t/${tag.code}`);
  }

  return { ok: true, message: `${item.name} deleted.` };
}
