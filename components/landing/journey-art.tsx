import type { ReactNode } from "react";
import { TagSticker } from "@/components/tag-sticker";
import { cn } from "@/lib/utils";

type ArtProps = { className?: string };

/** A drawn item with its printed sticker on top. `sticker` places the sticker in % of the drawing. */
function TaggedItem({
  viewBox,
  code,
  sticker,
  className,
  children,
}: {
  viewBox: string;
  code: string;
  sticker: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div aria-hidden="true" className={cn("relative", className)}>
      <svg
        viewBox={viewBox}
        fill="none"
        stroke="var(--foreground)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="block w-full overflow-visible"
      >
        {children}
      </svg>
      <TagSticker
        code={code}
        variant="mark"
        className={cn(
          "absolute shadow-[var(--shadow-sticker)] dark:shadow-none",
          sticker,
        )}
      />
    </div>
  );
}

export function TaggedBackpack({ className }: ArtProps) {
  return (
    <TaggedItem
      viewBox="0 0 300 372"
      code="p9ZxF6gTu2"
      sticker="top-[60%] left-[33%] w-[34%]"
      className={className}
    >
      <path d="M112 42c0-46 76-46 76 0" />
      <path
        d="M40 160c-30 10-30 150 4 170M260 160c30 10 30 150-4 170"
        fill="#2E4D6B"
      />
      <rect x="38" y="36" width="224" height="330" rx="66" fill="#5F80A1" />
      <path d="M38 150c60 26 164 26 224 0" />
      <path
        d="M66 120V98c0-24 20-40 44-40h80c24 0 44 16 44 40v22"
        stroke="#CCD9E6"
        strokeWidth="2"
        strokeDasharray="7 7"
      />
      <rect x="66" y="196" width="168" height="144" rx="24" fill="#CCD9E6" />
      <path d="M84 214h132" stroke="#1E2226" />
      <path d="M208 214v22" stroke="var(--honey-accent)" strokeWidth="6" />
    </TaggedItem>
  );
}

/** Leans right, so it can rest against the item next to it. */
export function TaggedIdCard({ className }: ArtProps) {
  return (
    <TaggedItem
      viewBox="0 0 260 260"
      code="b3RtW8nLc4"
      sticker="top-[42%] left-[53%] w-[28%] rotate-6"
      className={className}
    >
      {/* Lace: one closed loop, drawn as an outline with the color on top */}
      <path d="M188 30C166-14 76-12 46 88C30 144 10 190 11 224C12 244 24 253 40 253C58 253 67 240 66 218C64 172 80 112 102 74C122 38 158 14 188 30z" strokeWidth="13" />
      <path
        d="M188 30C166-14 76-12 46 88C30 144 10 190 11 224C12 244 24 253 40 253C58 253 67 240 66 218C64 172 80 112 102 74C122 38 158 14 188 30z"
        stroke="var(--primary)"
        strokeWidth="7"
      />
      <g transform="rotate(6 246 256)">
        <rect x="154" y="28" width="28" height="22" rx="4" fill="var(--honey-accent)" />
        <rect x="90" y="48" width="156" height="208" rx="14" fill="var(--card)" />
        <path
          d="M90 92h156V62c0-8-6-14-14-14H104c-8 0-14 6-14 14z"
          fill="var(--primary)"
        />
        <path d="M122 212h92M122 230h58" stroke="#A8A59E" />
      </g>
    </TaggedItem>
  );
}

/** Leans left, so it can rest against the item next to it. Kept closed: two buds above the sticker look like a face. */
export function TaggedEarbuds({ className }: ArtProps) {
  return (
    <TaggedItem
      viewBox="0 -3 205 131"
      code="v5HdY1sKe7"
      sticker="top-[42%] left-[23.2%] w-[30%] -rotate-10"
      className={className}
    >
      <g transform="rotate(-10 75 63)">
        <rect x="4" y="4" width="142" height="118" rx="44" fill="var(--honey-accent)" />
        <path d="M4 42h142" />
        <path d="M66 42c0 8 18 8 18 0" />
      </g>
      <g transform="rotate(-10 162 126)" fill="#FFFDFA">
        <rect x="162" y="50" width="18" height="76" rx="9" />
        <ellipse cx="184" cy="60" rx="23" ry="20" />
        <ellipse cx="197" cy="60" rx="4" ry="8" fill="#1E2226" stroke="none" />
      </g>
    </TaggedItem>
  );
}

export function TaggedTumbler({ className }: ArtProps) {
  return (
    <TaggedItem
      viewBox="0 0 300 372"
      code="k7QmX2pAz9"
      sticker="top-[46%] left-[33%] w-[34%]"
      className={className}
    >
      {/* Carry loop: a thick strap drawn as an outline with the color on top */}
      <path d="M114 66V48c0-48 72-48 72 0v18" strokeWidth="19" />
      <path
        d="M114 66V48c0-48 72-48 72 0v18"
        stroke="#2E4D6B"
        strokeWidth="13"
      />
      <path
        d="M66 152c0-26 14-38 36-46h96c22 8 36 20 36 46v186c0 16-12 28-28 28H94c-16 0-28-12-28-28z"
        fill="#5F80A1"
      />
      <path
        d="M66 316h168v22c0 16-12 28-28 28H94c-16 0-28-12-28-28z"
        fill="#2E4D6B"
      />
      <rect x="92" y="62" width="116" height="46" rx="11" fill="#CCD9E6" />
      <path d="M84 160v134" stroke="#CCD9E6" strokeWidth="5" />
    </TaggedItem>
  );
}

export function TaggedLaptop({ className }: ArtProps) {
  return (
    <TaggedItem
      viewBox="0 0 360 248"
      code="j4MwN8qRa5"
      sticker="top-[34%] left-[38%] w-[24%]"
      className={className}
    >
      <rect x="3" y="3" width="354" height="238" rx="18" fill="#CBD1D8" />
      <path d="M130 241h100" strokeWidth="7" />
    </TaggedItem>
  );
}

/** The cut line from the printed sheet, used as the route home. Coordinates are % of the box. */
export function CutLine({ d, className }: { d: string; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      fill="none"
      className={cn("pointer-events-none absolute inset-0 size-full overflow-visible", className)}
    >
      <path
        d={d}
        stroke="var(--primary)"
        strokeWidth="4"
        strokeDasharray="14 12"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
