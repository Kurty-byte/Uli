// shortcut: hardcoded demo data stands in for Supabase, replace with queries once auth is wired.

export type TagStatus = "unclaimed" | "active" | "disabled";

export type Item = {
  id: string;
  name: string;
  ownerMessage: string | null;
  rewardNote: string | null;
  lostAt: string | null;
};

export type Tag = {
  id: string;
  code: string; // 10-char base62, matches tags_code_format in the core migration
  status: TagStatus;
  itemId: string | null;
  lastScanAt: string | null;
};

export type Message = {
  id: string;
  sender: "owner" | "finder";
  body: string;
  at: string;
  location?: { lat: number; lng: number };
};

export type Conversation = {
  id: string;
  tagCode: string;
  itemId: string;
  status: "open" | "returned" | "closed";
  unread: boolean;
  messages: Message[];
};

export const items: Item[] = [
  {
    id: "itm_backpack",
    name: "Black Jansport backpack",
    ownerMessage: "My school ID and notes are inside. Thank you!",
    rewardNote: null,
    lostAt: null,
  },
  {
    id: "itm_umbrella",
    name: "Blue folding umbrella",
    ownerMessage: "It was a gift from my lola. I would love to get it back.",
    rewardNote: "₱300",
    lostAt: "2026-12-06T09:10:00+08:00",
  },
  {
    id: "itm_id",
    name: "CMU school ID",
    ownerMessage: "I need this to enter campus. Please message me.",
    rewardNote: null,
    lostAt: null,
  },
  {
    id: "itm_tumbler",
    name: "Green tumbler",
    ownerMessage: null,
    rewardNote: null,
    lostAt: null,
  },
];

export const tags: Tag[] = [
  { id: "tag_1", code: "k7QmX2pAz9", status: "active", itemId: "itm_backpack", lastScanAt: "2026-12-08T14:02:00+08:00" },
  { id: "tag_2", code: "R4tNw8LcYe", status: "active", itemId: "itm_umbrella", lastScanAt: "2026-12-07T17:45:00+08:00" },
  { id: "tag_3", code: "b2HvJ9sKqP", status: "active", itemId: "itm_id", lastScanAt: null },
  { id: "tag_4", code: "p8FcV6yRhU", status: "disabled", itemId: "itm_tumbler", lastScanAt: "2026-10-02T08:30:00+08:00" },
  { id: "tag_5", code: "Z5gTn3xWdM", status: "unclaimed", itemId: null, lastScanAt: null },
];

export const conversations: Conversation[] = [
  {
    id: "cnv_umbrella",
    tagCode: "R4tNw8LcYe",
    itemId: "itm_umbrella",
    status: "open",
    unread: true,
    messages: [
      { id: "m1", sender: "finder", body: "Hi! I found your umbrella at the library entrance.", at: "2026-12-07T17:46:00+08:00" },
      { id: "m2", sender: "finder", body: "", at: "2026-12-07T17:46:30+08:00", location: { lat: 7.8618, lng: 125.0526 } },
      { id: "m3", sender: "owner", body: "Thank you so much! Can I pick it up at the main gate guard post?", at: "2026-12-07T18:02:00+08:00" },
      { id: "m4", sender: "finder", body: "Sure, I'll leave it with Kuya Ben there tomorrow morning.", at: "2026-12-07T18:05:00+08:00" },
    ],
  },
  {
    id: "cnv_backpack",
    tagCode: "k7QmX2pAz9",
    itemId: "itm_backpack",
    status: "returned",
    unread: false,
    messages: [
      { id: "m1", sender: "finder", body: "Found your bag in room 204.", at: "2026-11-20T10:15:00+08:00" },
      { id: "m2", sender: "owner", body: "Got it back. Salamat kaayo!", at: "2026-11-20T13:40:00+08:00" },
    ],
  },
];

export const FREE_TAG_LIMIT = 10;

export const getItem = (id: string) => items.find((i) => i.id === id);
export const getTagByCode = (code: string) => tags.find((t) => t.code === code);
export const getConversation = (id: string) => conversations.find((c) => c.id === id);
export const tagsForItem = (itemId: string) => tags.filter((t) => t.itemId === itemId);

export function formatWhen(iso: string | null) {
  if (!iso) return "Never scanned";
  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Manila",
  }).format(new Date(iso));
}
