import type { ParseResult } from "@/lib/items/parse";

export type ParsedChatMessage = {
  body: string | null;
  lat: number | null;
  lng: number | null;
  locationAccuracyM: number | null;
};

/**
 * Validate and normalize an incoming chat message (text, location, and/or photo).
 */
export function parseChatMessageInput(raw: {
  body?: unknown;
  lat?: unknown;
  lng?: unknown;
  locationAccuracyM?: unknown;
  hasPhoto?: boolean;
}): ParseResult<ParsedChatMessage> {
  const rawBody = typeof raw.body === "string" ? raw.body.trim() : "";
  if ([...rawBody].length > 2000) {
    return { ok: false, error: "Message must be 2000 characters or fewer." };
  }
  const body = rawBody || null;

  const hasLat = raw.lat !== undefined && raw.lat !== null && raw.lat !== "";
  const hasLng = raw.lng !== undefined && raw.lng !== null && raw.lng !== "";
  if (hasLat !== hasLng) {
    return { ok: false, error: "Location requires both latitude and longitude." };
  }

  let lat: number | null = null;
  let lng: number | null = null;
  let locationAccuracyM: number | null = null;

  if (hasLat && hasLng) {
    const parsedLat = typeof raw.lat === "number" ? raw.lat : Number(raw.lat);
    const parsedLng = typeof raw.lng === "number" ? raw.lng : Number(raw.lng);
    if (
      !Number.isFinite(parsedLat) ||
      !Number.isFinite(parsedLng) ||
      parsedLat < -90 ||
      parsedLat > 90 ||
      parsedLng < -180 ||
      parsedLng > 180
    ) {
      return { ok: false, error: "Invalid location coordinates." };
    }
    lat = parsedLat;
    lng = parsedLng;

    if (
      raw.locationAccuracyM !== undefined &&
      raw.locationAccuracyM !== null &&
      raw.locationAccuracyM !== ""
    ) {
      const acc =
        typeof raw.locationAccuracyM === "number"
          ? raw.locationAccuracyM
          : Number(raw.locationAccuracyM);
      if (Number.isFinite(acc) && acc >= 0) {
        locationAccuracyM = acc;
      }
    }
  }

  if (!body && lat === null && !raw.hasPhoto) {
    return {
      ok: false,
      error: "Write a message, attach a photo, or share your location.",
    };
  }

  return {
    ok: true,
    value: { body, lat, lng, locationAccuracyM },
  };
}

/**
 * Validate optional thank-you note when marking an item returned (max 500 chars).
 */
export function parseThankYouNote(raw: unknown): ParseResult<string | null> {
  const note = typeof raw === "string" ? raw.trim() : "";
  if ([...note].length > 500) {
    return {
      ok: false,
      error: "Thank-you note must be 500 characters or fewer.",
    };
  }
  return { ok: true, value: note || null };
}
