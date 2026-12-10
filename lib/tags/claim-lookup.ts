import { MAX_ACTIVE_TAGS } from "../limits.ts";

export type ClaimLookupResult =
  | { status: "claimable"; code: string }
  | {
      status: "already-owned";
      code: string;
      tagStatus: "active" | "disabled";
      itemId: string | null;
      itemName: string | null;
    }
  | {
      status: "error";
      reason:
        | "unauthenticated"
        | "invalid-code"
        | "not-found"
        | "other-owner"
        | "limit-reached";
      message: string;
    };

export type TagLookupRecord = {
  code: string;
  status: string;
  owner_id: string | null;
  items: { id: string; name: string } | null;
};

/**
 * Classify a fetched tag record for an authenticated user attempting to claim it.
 */
export function classifyTagForClaim({
  userId,
  activeCount,
  tag,
}: {
  userId: string;
  activeCount: number;
  tag: TagLookupRecord | null;
}): ClaimLookupResult {
  if (!tag) {
    return {
      status: "error",
      reason: "not-found",
      message: "No Uli tag matches that code. Check the characters and try again.",
    };
  }

  if (tag.owner_id && tag.owner_id !== userId) {
    return {
      status: "error",
      reason: "other-owner",
      message: "This tag belongs to another account.",
    };
  }

  if (tag.status !== "unclaimed") {
    if (tag.owner_id === userId) {
      return {
        status: "already-owned",
        code: tag.code,
        tagStatus: tag.status === "disabled" ? "disabled" : "active",
        itemId: tag.items?.id ?? null,
        itemName: tag.items?.name ?? null,
      };
    }

    return {
      status: "error",
      reason: "other-owner",
      message: "This tag has already been claimed.",
    };
  }

  if (activeCount >= MAX_ACTIVE_TAGS) {
    return {
      status: "error",
      reason: "limit-reached",
      message: `All ${MAX_ACTIVE_TAGS} active tag slots are in use. Disable an unused tag first.`,
    };
  }

  return {
    status: "claimable",
    code: tag.code,
  };
}
