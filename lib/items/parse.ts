export type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export type ParsedItemInput = {
  name: string;
  ownerMessage: string | null;
  rewardNote: string | null;
};

const UUID_WEBP_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/i;

/**
 * Validate and normalize item form fields to match Postgres constraints.
 */
export function parseItemInput(raw: {
  name: unknown;
  ownerMessage?: unknown;
  rewardNote?: unknown;
}): ParseResult<ParsedItemInput> {
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  if (!name) {
    return { ok: false, error: "Enter an item name." };
  }
  if ([...name].length > 80) {
    return { ok: false, error: "Item name must be 80 characters or fewer." };
  }

  const rawMessage =
    typeof raw.ownerMessage === "string" ? raw.ownerMessage.trim() : "";
  if ([...rawMessage].length > 280) {
    return {
      ok: false,
      error: "Message to the finder must be 280 characters or fewer.",
    };
  }

  const rawReward =
    typeof raw.rewardNote === "string" ? raw.rewardNote.trim() : "";
  if ([...rawReward].length > 60) {
    return { ok: false, error: "Reward note must be 60 characters or fewer." };
  }

  return {
    ok: true,
    value: {
      name,
      ownerMessage: rawMessage || null,
      rewardNote: rawReward || null,
    },
  };
}

/**
 * Verify that an item photo_path belongs to the owner and uses `{ownerId}/{uuid}.webp`.
 */
export function isValidItemPhotoPath(
  userId: string,
  photoPath: string | null | undefined,
): boolean {
  if (photoPath == null) return true;
  const prefix = `${userId}/`;
  if (!photoPath.startsWith(prefix)) return false;
  return UUID_WEBP_RE.test(photoPath.slice(prefix.length));
}
