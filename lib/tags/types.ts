export type TagStatus = "unclaimed" | "active" | "disabled";
export type DisplayTagStatus = TagStatus | "lost";

export type TagItemSummary = {
  id: string;
  name: string;
  ownerMessage: string | null;
  rewardNote: string | null;
  lostAt: string | null;
  photoPath: string | null;
  photoUrl: string | null;
};

export type DashboardTagRow = {
  id: string;
  code: string;
  status: TagStatus;
  displayStatus: DisplayTagStatus;
  itemId: string | null;
  lastScanAt: string | null;
  createdAt: string;
  item: TagItemSummary | null;
};

export type StatusCounts = {
  all: number;
  lost: number;
  active: number;
  unclaimed: number;
  disabled: number;
};

export type DashboardTagsData = {
  rows: DashboardTagRow[];
  counts: StatusCounts;
};

export type OwnerItemOption = {
  id: string;
  name: string;
  lostAt: string | null;
};

export type ItemDetailTag = {
  id: string;
  code: string;
  status: TagStatus;
  displayStatus: DisplayTagStatus;
  lastScanAt: string | null;
};

export type ItemDetailData = TagItemSummary & {
  tags: ItemDetailTag[];
};

export function formatWhen(iso: string | null): string {
  if (!iso) return "Never scanned";
  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Manila",
  }).format(new Date(iso));
}
