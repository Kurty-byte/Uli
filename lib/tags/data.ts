import "server-only";

import { cache } from "react";
import { requireUser } from "@/lib/profile/data";
import { createClient } from "@/lib/supabase/server";
import type {
  DashboardTagRow,
  DashboardTagsData,
  DisplayTagStatus,
  ItemDetailData,
  OwnerItemOption,
  StatusCounts,
  TagStatus,
} from "./types";

const SIGNED_PHOTO_TTL = 3600;

const STATUS_SORT_ORDER: Record<DisplayTagStatus, number> = {
  lost: 0,
  active: 1,
  unclaimed: 2,
  disabled: 3,
};

function toDisplayStatus(
  status: TagStatus,
  lostAt: string | null,
): DisplayTagStatus {
  if (status === "active" && lostAt) return "lost";
  return status;
}

async function signItemPhotoUrls(
  supabase: Awaited<ReturnType<typeof createClient>>,
  paths: Array<string | null | undefined>,
): Promise<Map<string, string>> {
  const uniquePaths = Array.from(
    new Set(paths.filter((p): p is string => Boolean(p))),
  );
  const urlMap = new Map<string, string>();
  if (uniquePaths.length === 0) return urlMap;

  const { data } = await supabase.storage
    .from("item-photos")
    .createSignedUrls(uniquePaths, SIGNED_PHOTO_TTL);

  for (const entry of data ?? []) {
    if (entry.path && entry.signedUrl) {
      urlMap.set(entry.path, entry.signedUrl);
    }
  }
  return urlMap;
}

/**
 * Lightweight active-tag count for sidebar and Settings usage meters.
 */
export const getActiveTagCount = cache(
  async (): Promise<{ activeCount: number }> => {
    const user = await requireUser();
    const supabase = await createClient();

    const { count } = await supabase
      .from("tags")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id)
      .eq("status", "active");

    return { activeCount: count ?? 0 };
  },
);

/**
 * Load all tags belonging to the current owner with linked items, signed
 * photo URLs, latest scan timestamps, and status counts.
 */
export const getDashboardTags = cache(
  async (): Promise<DashboardTagsData> => {
    const user = await requireUser();
    const supabase = await createClient();

    const { data: tagRows, error } = await supabase
      .from("tags")
      .select(
        `
        id,
        code,
        status,
        item_id,
        created_at,
        items (
          id,
          name,
          owner_message,
          reward_note,
          lost_at,
          photo_path
        )
      `,
      )
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false });

    if (error || !tagRows) {
      return {
        rows: [],
        counts: { all: 0, lost: 0, active: 0, unclaimed: 0, disabled: 0 },
      };
    }

    const tagIds = tagRows.map((t) => t.id);
    const lastScanMap = new Map<string, string>();

    if (tagIds.length > 0) {
      const { data: scanRows } = await supabase
        .from("scans")
        .select("tag_id, scanned_at")
        .in("tag_id", tagIds)
        .order("scanned_at", { ascending: false });

      for (const scan of scanRows ?? []) {
        if (!lastScanMap.has(scan.tag_id)) {
          lastScanMap.set(scan.tag_id, scan.scanned_at);
        }
      }
    }

    const photoUrls = await signItemPhotoUrls(
      supabase,
      tagRows.map((t) => t.items?.photo_path),
    );

    const counts: StatusCounts = {
      all: tagRows.length,
      lost: 0,
      active: 0,
      unclaimed: 0,
      disabled: 0,
    };

    const rows: DashboardTagRow[] = tagRows.map((t) => {
      const item = t.items
        ? {
            id: t.items.id,
            name: t.items.name,
            ownerMessage: t.items.owner_message,
            rewardNote: t.items.reward_note,
            lostAt: t.items.lost_at,
            photoPath: t.items.photo_path,
            photoUrl: t.items.photo_path
              ? (photoUrls.get(t.items.photo_path) ?? null)
              : null,
          }
        : null;

      const displayStatus = toDisplayStatus(t.status, item?.lostAt ?? null);
      if (t.status === "active") counts.active += 1;
      if (t.status === "unclaimed") counts.unclaimed += 1;
      if (t.status === "disabled") counts.disabled += 1;
      if (displayStatus === "lost") counts.lost += 1;

      return {
        id: t.id,
        code: t.code,
        status: t.status,
        displayStatus,
        itemId: t.item_id,
        lastScanAt: lastScanMap.get(t.id) ?? null,
        createdAt: t.created_at,
        item,
      };
    });

    rows.sort((a, b) => {
      const orderDiff =
        STATUS_SORT_ORDER[a.displayStatus] - STATUS_SORT_ORDER[b.displayStatus];
      if (orderDiff !== 0) return orderDiff;
      return b.createdAt.localeCompare(a.createdAt);
    });

    return { rows, counts };
  },
);

/**
 * Load lightweight item list for Reassign and Claim-to-existing pickers.
 */
export const getOwnerItems = cache(async (): Promise<OwnerItemOption[]> => {
  const user = await requireUser();
  const supabase = await createClient();

  const { data } = await supabase
    .from("items")
    .select("id, name, lost_at")
    .eq("owner_id", user.id)
    .order("updated_at", { ascending: false });

  return (data ?? []).map((item) => ({
    id: item.id,
    name: item.name,
    lostAt: item.lost_at,
  }));
});

/**
 * Load a single item and all tags linked to it for `/dashboard/items/[id]`.
 */
export const getItemDetail = cache(
  async (itemId: string): Promise<ItemDetailData | null> => {
    const user = await requireUser();
    const supabase = await createClient();

    const { data: item } = await supabase
      .from("items")
      .select("id, name, owner_message, reward_note, lost_at, photo_path")
      .eq("id", itemId)
      .eq("owner_id", user.id)
      .maybeSingle();

    if (!item) return null;

    const [{ data: tagRows }, photoUrls] = await Promise.all([
      supabase
        .from("tags")
        .select("id, code, status, created_at")
        .eq("item_id", item.id)
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false }),
      signItemPhotoUrls(supabase, [item.photo_path]),
    ]);

    const tagIds = (tagRows ?? []).map((t) => t.id);
    const lastScanMap = new Map<string, string>();
    if (tagIds.length > 0) {
      const { data: scanRows } = await supabase
        .from("scans")
        .select("tag_id, scanned_at")
        .in("tag_id", tagIds)
        .order("scanned_at", { ascending: false });

      for (const scan of scanRows ?? []) {
        if (!lastScanMap.has(scan.tag_id)) {
          lastScanMap.set(scan.tag_id, scan.scanned_at);
        }
      }
    }

    return {
      id: item.id,
      name: item.name,
      ownerMessage: item.owner_message,
      rewardNote: item.reward_note,
      lostAt: item.lost_at,
      photoPath: item.photo_path,
      photoUrl: item.photo_path
        ? (photoUrls.get(item.photo_path) ?? null)
        : null,
      tags: (tagRows ?? []).map((t) => ({
        id: t.id,
        code: t.code,
        status: t.status,
        displayStatus: toDisplayStatus(t.status, item.lost_at),
        lastScanAt: lastScanMap.get(t.id) ?? null,
      })),
    };
  },
);
