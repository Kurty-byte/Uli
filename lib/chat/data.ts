import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { notifyOwnerTagScanned } from "@/lib/notifications/email";
import { requireUser } from "@/lib/profile/data";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isConversationIdleExpired } from "./expiration";
import {
  expireConversationIfIdle,
  expireIdleConversationsByIds,
} from "./expiration-server";
import {
  finderConversationCookieName,
  hashUserAgent,
  tokensMatch,
} from "./finder-cookie";
import type {
  ChatMessageDTO,
  ChatThreadData,
  ChatViewer,
  InboxConversationRow,
} from "./types";

const SIGNED_PHOTO_TTL = 3600;
const SCAN_EMAIL_COOLDOWN_MS = 5 * 60 * 1000;

/**
 * Record a finder scan and send a 5-minute throttled scan alert email.
 */
export async function recordTagScanAndNotify(params: {
  tagId: string;
  ownerId: string | null;
  itemId: string;
  itemName: string;
  cityRaw: string | null;
  countryRaw: string | null;
  userAgent: string | null;
}) {
  const admin = createAdminClient();
  const city = params.cityRaw
    ? decodeURIComponent(params.cityRaw).slice(0, 100)
    : null;
  const countryCode =
    params.countryRaw && /^[A-Z]{2}$/.test(params.countryRaw)
      ? params.countryRaw
      : null;
  const userAgentHash = hashUserAgent(params.userAgent);

  const cooldownSince = new Date(
    Date.now() - SCAN_EMAIL_COOLDOWN_MS,
  ).toISOString();
  const { data: recentScan } = await admin
    .from("scans")
    .select("id")
    .eq("tag_id", params.tagId)
    .gte("scanned_at", cooldownSince)
    .limit(1)
    .maybeSingle();

  await admin.from("scans").insert({
    tag_id: params.tagId,
    city,
    country_code: countryCode,
    user_agent_hash: userAgentHash,
  });

  if (!recentScan && params.ownerId) {
    try {
      await notifyOwnerTagScanned({
        ownerId: params.ownerId,
        itemId: params.itemId,
        itemName: params.itemName,
        city,
      });
    } catch (err) {
      console.error("notifyOwnerTagScanned failed:", err);
    }
  }
}

export async function signStoragePaths(
  client:
    | Awaited<ReturnType<typeof createClient>>
    | ReturnType<typeof createAdminClient>,
  bucket: "item-photos" | "message-photos",
  paths: Array<string | null | undefined>,
): Promise<Map<string, string>> {
  const uniquePaths = Array.from(
    new Set(paths.filter((p): p is string => Boolean(p))),
  );
  const urlMap = new Map<string, string>();
  if (uniquePaths.length === 0) return urlMap;

  const { data } = await client.storage
    .from(bucket)
    .createSignedUrls(uniquePaths, SIGNED_PHOTO_TTL);

  for (const entry of data ?? []) {
    if (entry.path && entry.signedUrl) {
      urlMap.set(entry.path, entry.signedUrl);
    }
  }
  return urlMap;
}

function summarizeMessage(msg: {
  body: string | null;
  photo_path: string | null;
  lat: number | null;
}): string {
  if (msg.body) return msg.body;
  if (msg.lat !== null) return "Shared location";
  if (msg.photo_path) return "Sent a photo";
  return "";
}

/**
 * Count open, unblocked conversations where the latest message is from the
 * finder and hasn't been read by the owner yet.
 */
export const getUnreadConversationCount = cache(async (): Promise<number> => {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: convs } = await supabase
    .from("conversations")
    .select("id, last_message_at, owner_read_at, tags!inner(owner_id)")
    .eq("tags.owner_id", user.id)
    .eq("status", "open")
    .is("blocked_at", null);

  if (!convs || convs.length === 0) return 0;

  const candidateIds = convs
    .filter(
      (c) =>
        !isConversationIdleExpired({
          status: "open",
          lastMessageAt: c.last_message_at,
        }) &&
        (!c.owner_read_at || c.last_message_at > c.owner_read_at),
    )
    .map((c) => c.id);

  if (candidateIds.length === 0) return 0;

  const { data: msgs } = await supabase
    .from("messages")
    .select("conversation_id, sender, id")
    .in("conversation_id", candidateIds)
    .order("id", { ascending: false });

  const latestSender = new Map<string, ChatViewer>();
  for (const m of msgs ?? []) {
    if (!latestSender.has(m.conversation_id)) {
      latestSender.set(m.conversation_id, m.sender);
    }
  }

  let unread = 0;
  for (const id of candidateIds) {
    if (latestSender.get(id) === "finder") {
      unread += 1;
    }
  }
  return unread;
});

/**
 * Load all conversations for the signed-in owner's `/dashboard/messages` inbox.
 */
export const getOwnerConversations = cache(
  async (): Promise<InboxConversationRow[]> => {
    const user = await requireUser();
    const supabase = await createClient();

    const { data: convs } = await supabase
      .from("conversations")
      .select(
        `
        id,
        status,
        blocked_at,
        last_message_at,
        owner_read_at,
        tags!inner ( code, owner_id ),
        items ( id, name, photo_path )
      `,
      )
      .eq("tags.owner_id", user.id)
      .order("last_message_at", { ascending: false });

    if (!convs || convs.length === 0) return [];

    const expiredIds = convs
      .filter((c) =>
        isConversationIdleExpired({
          status: c.status,
          lastMessageAt: c.last_message_at,
        }),
      )
      .map((c) => c.id);

    const convIds = convs.map((c) => c.id);
    const [{ data: msgs }, itemPhotos, newlyClosedIds] = await Promise.all([
      supabase
        .from("messages")
        .select("id, conversation_id, sender, body, photo_path, lat")
        .in("conversation_id", convIds)
        .order("id", { ascending: false }),
      signStoragePaths(
        supabase,
        "item-photos",
        convs.map((c) => c.items?.photo_path),
      ),
      expireIdleConversationsByIds(expiredIds),
    ]);

    const latestByConv = new Map<
      string,
      NonNullable<typeof msgs>[number]
    >();
    for (const m of msgs ?? []) {
      if (!latestByConv.has(m.conversation_id)) {
        latestByConv.set(m.conversation_id, m);
      }
    }

    return convs.map((c) => {
      const latest = latestByConv.get(c.id);
      const effectiveStatus = newlyClosedIds.has(c.id) ? "closed" : c.status;
      const isUnread =
        effectiveStatus === "open" &&
        !c.blocked_at &&
        latest?.sender === "finder" &&
        (!c.owner_read_at || c.last_message_at > c.owner_read_at);

      return {
        id: c.id,
        tagCode: c.tags.code,
        itemId: c.items?.id ?? null,
        itemName: c.items?.name ?? "Tagged item",
        itemPhotoUrl: c.items?.photo_path
          ? (itemPhotos.get(c.items.photo_path) ?? null)
          : null,
        status: effectiveStatus,
        blocked: Boolean(c.blocked_at),
        unread: isUnread,
        lastMessageAt: c.last_message_at,
        lastMessageSender: latest?.sender ?? null,
        lastMessagePreview: latest ? summarizeMessage(latest) : "",
      };
    });
  },
);

/**
 * Load a chat thread for either the signed-in owner or an anonymous finder
 * holding a matching `uli_fc_<conversationId>` HTTP-only cookie.
 */
export const getChatThread = cache(
  async (conversationId: string): Promise<ChatThreadData | null> => {
    const supabase = await createClient();
    const admin = createAdminClient();
    // Run the local JWT check alongside the conversation fetch instead of a serial getUser() round trip.
    const [{ data: claimsData }, { data: conv }] = await Promise.all([
      supabase.auth.getClaims(),
      admin
        .from("conversations")
        .select(
          `
        id,
        status,
        blocked_at,
        thank_you_note,
        finder_token_hash,
        last_message_at,
        owner_read_at,
        tags!inner ( code, owner_id ),
        items ( id, name, lost_at, photo_path )
      `,
        )
        .eq("id", conversationId)
        .maybeSingle(),
    ]);
    const userId = claimsData?.claims?.sub;

    if (!conv) return null;

    let viewer: ChatViewer | null = null;
    if (userId && conv.tags.owner_id === userId) {
      viewer = "owner";
    } else {
      const cookieStore = await cookies();
      const rawToken = cookieStore.get(
        finderConversationCookieName(conversationId),
      )?.value;
      if (rawToken && tokensMatch(rawToken, conv.finder_token_hash)) {
        viewer = "finder";
      }
    }

    if (!viewer) return null;

    let effectiveStatus = conv.status;
    if (
      effectiveStatus === "open" &&
      isConversationIdleExpired({
        status: effectiveStatus,
        lastMessageAt: conv.last_message_at,
      })
    ) {
      const result = await expireConversationIfIdle(conv.id, {
        status: effectiveStatus,
        last_message_at: conv.last_message_at,
      });
      if (result.expired) {
        effectiveStatus = "closed";
      }
    }

    if (
      viewer === "owner" &&
      (!conv.owner_read_at || conv.last_message_at > conv.owner_read_at)
    ) {
      await supabase
        .from("conversations")
        .update({ owner_read_at: new Date().toISOString() })
        .eq("id", conversationId);
    }

    const { data: rawMessages } = await admin
      .from("messages")
      .select(
        "id, sender, body, photo_path, lat, lng, location_accuracy_m, created_at",
      )
      .eq("conversation_id", conversationId)
      .order("id", { ascending: true });

    const [photoUrls, itemPhotoUrls] = await Promise.all([
      signStoragePaths(
        admin,
        "message-photos",
        (rawMessages ?? []).map((m) => m.photo_path),
      ),
      signStoragePaths(admin, "item-photos", [conv.items?.photo_path]),
    ]);

    const messages: ChatMessageDTO[] = (rawMessages ?? []).map((m) => ({
      id: m.id,
      sender: m.sender,
      body: m.body,
      photoUrl: m.photo_path ? (photoUrls.get(m.photo_path) ?? null) : null,
      lat: m.lat,
      lng: m.lng,
      locationAccuracyM: m.location_accuracy_m,
      createdAt: m.created_at,
    }));

    return {
      conversationId: conv.id,
      tagCode: conv.tags.code,
      itemId: conv.items?.id ?? null,
      itemName: conv.items?.name ?? "Tagged item",
      itemPhotoUrl: conv.items?.photo_path
        ? (itemPhotoUrls.get(conv.items.photo_path) ?? null)
        : null,
      itemLost: Boolean(conv.items?.lost_at),
      status: effectiveStatus,
      blocked: Boolean(conv.blocked_at),
      thankYouNote: conv.thank_you_note,
      viewer,
      messages,
    };
  },
);

/**
 * Load the signed-in owner's alert preferences for Settings.
 */
export const getAlertPreferences = cache(
  async (): Promise<{
    emailAlertsEnabled: boolean;
    scanAlertsEnabled: boolean;
  }> => {
    const user = await requireUser();
    const supabase = await createClient();

    const { data } = await supabase
      .from("profiles")
      .select("email_alerts_enabled, scan_alerts_enabled")
      .eq("id", user.id)
      .maybeSingle();

    return {
      emailAlertsEnabled: data?.email_alerts_enabled ?? true,
      scanAlertsEnabled: data?.scan_alerts_enabled ?? true,
    };
  },
);
