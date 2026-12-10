export type StickerSizeId = "s" | "m" | "l";

export const DEFAULT_STICKER_SIZE: StickerSizeId = "m";

export const STICKER_SIZE_IDS: readonly StickerSizeId[] = ["s", "m", "l"];

export const MM_TO_PT = 72 / 25.4;

export type StickerSizeSpec = {
  id: StickerSizeId;
  label: string;
  shortLabel: string;
  sizeMm: number;
  examples: string;
  cols: number;
  rows: number;
  perSheet: number;
  gapXMm: number;
  gapYMm: number;
  compact: boolean;
};

export const STICKER_SIZES: Record<StickerSizeId, StickerSizeSpec> = {
  s: {
    id: "s",
    label: "Small",
    shortLabel: "S",
    sizeMm: 30,
    examples: "Keys, chargers, earbuds, IDs",
    cols: 5,
    rows: 7,
    perSheet: 35,
    gapXMm: 6,
    gapYMm: 8,
    compact: true,
  },
  m: {
    id: "m",
    label: "Medium",
    shortLabel: "M",
    sizeMm: 40,
    examples: "Tumblers, wallets, umbrellas, phones",
    cols: 4,
    rows: 5,
    perSheet: 20,
    gapXMm: 6,
    gapYMm: 8,
    compact: false,
  },
  l: {
    id: "l",
    label: "Large",
    shortLabel: "L",
    sizeMm: 55,
    examples: "Laptops, backpacks, luggage",
    cols: 3,
    rows: 4,
    perSheet: 12,
    gapXMm: 6,
    gapYMm: 8,
    compact: false,
  },
};

export function isStickerSize(value: unknown): value is StickerSizeId {
  return value === "s" || value === "m" || value === "l";
}

export function parseStickerSize(value: unknown): StickerSizeId {
  return isStickerSize(value) ? value : DEFAULT_STICKER_SIZE;
}

export function getStickerSizeSpec(
  size: StickerSizeId = DEFAULT_STICKER_SIZE,
): StickerSizeSpec {
  return STICKER_SIZES[size];
}

export function mmToPt(mm: number): number {
  return mm * MM_TO_PT;
}
