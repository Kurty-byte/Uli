"use client";

import {
  getStickerSizeSpec,
  STICKER_SIZE_IDS,
  STICKER_SIZES,
  type StickerSizeId,
} from "@/lib/tags/sticker-sizes";
import { cn } from "@/lib/utils";

type StickerSizePickerProps = {
  value: StickerSizeId;
  onChange: (size: StickerSizeId) => void;
  showPerSheet?: boolean;
  disabled?: boolean;
  className?: string;
};

export function StickerSizePicker({
  value,
  onChange,
  showPerSheet = false,
  disabled = false,
  className,
}: StickerSizePickerProps) {
  const activeSpec = getStickerSizeSpec(value);

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-label">Sticker size</span>
        <span className="text-caption text-muted-foreground tabular-nums">
          {activeSpec.sizeMm} × {activeSpec.sizeMm} mm
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Sticker size"
        className="grid grid-cols-3 gap-2"
      >
        {STICKER_SIZE_IDS.map((id) => {
          const spec = STICKER_SIZES[id];
          const selected = value === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(id)}
              className={cn(
                "flex min-h-11 flex-col items-start justify-center rounded-md border px-3 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
                selected
                  ? "border-primary bg-accent/60 text-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted/40",
              )}
            >
              <span className="flex w-full items-baseline justify-between gap-1">
                <span className="text-small font-medium">{spec.label}</span>
                <span className="text-caption text-muted-foreground tabular-nums">
                  {spec.sizeMm} mm
                </span>
              </span>
              {showPerSheet && (
                <span className="text-caption text-muted-foreground tabular-nums">
                  {spec.perSheet}/page
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-caption text-muted-foreground">
        Best for {activeSpec.examples.toLowerCase()}
        {activeSpec.compact ? " · Compact layout (QR + code)" : ""}.
      </p>
    </div>
  );
}
