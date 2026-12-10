import { cn } from "@/lib/utils";

type IllustrationProps = {
  className?: string;
};

/**
 * Clean backpack silhouette with a dangling honey-accented Uli QR luggage tag.
 * Uses CSS semantic tokens so it adapts cleanly to Light and Dark mode.
 */
export function BackpackTagIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={cn("size-24 shrink-0", className)}
    >
      {/* Handle loop */}
      <path
        d="M48 24c0-7 5.5-11 12-11s12 4 12 11"
        stroke="var(--foreground)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Main backpack body */}
      <rect
        x="28"
        y="24"
        width="64"
        height="76"
        rx="18"
        fill="var(--accent)"
        stroke="var(--foreground)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Top flap seam */}
      <path
        d="M28 50c10 7 54 7 64 0"
        stroke="var(--primary)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Front pocket */}
      <rect
        x="38"
        y="62"
        width="44"
        height="28"
        rx="8"
        fill="var(--card)"
        stroke="var(--foreground)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Pocket zipper line */}
      <path
        d="M44 70h32"
        stroke="var(--primary)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      {/* Tag string */}
      <path
        d="M84 44c8 1 12 6 12 12"
        stroke="var(--foreground)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      {/* Dangling honey luggage tag */}
      <g transform="rotate(8 96 68)">
        <rect
          x="84"
          y="54"
          width="24"
          height="32"
          rx="5"
          fill="var(--card)"
          stroke="var(--foreground)"
          strokeWidth="1.75"
        />
        <rect
          x="84"
          y="54"
          width="24"
          height="8"
          rx="3"
          fill="var(--honey-accent)"
        />
        <circle cx="96" cy="58" r="1.75" fill="var(--card)" />
        {/* Mini QR mark */}
        <rect x="89" y="66" width="5" height="5" rx="0.75" fill="var(--foreground)" />
        <rect x="98" y="66" width="5" height="5" rx="0.75" fill="var(--foreground)" />
        <rect x="89" y="75" width="5" height="5" rx="0.75" fill="var(--foreground)" />
        <rect x="96" y="74" width="2.5" height="2.5" fill="var(--primary)" />
        <rect x="100" y="77.5" width="3" height="2.5" fill="var(--primary)" />
      </g>
    </svg>
  );
}

/**
 * Everyday keys on a ring with a honey-topped Uli fob tag.
 */
export function KeysTagIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={cn("size-24 shrink-0", className)}
    >
      {/* Keyring */}
      <circle
        cx="54"
        cy="34"
        r="12"
        fill="var(--card)"
        stroke="var(--foreground)"
        strokeWidth="2.25"
      />
      {/* Brass/honey key */}
      <g transform="rotate(-24 50 42)">
        <circle
          cx="44"
          cy="56"
          r="9"
          fill="var(--honey-accent)"
          stroke="var(--foreground)"
          strokeWidth="1.75"
        />
        <circle cx="44" cy="56" r="2.5" fill="var(--card)" />
        <path
          d="M44 65v28l5-3v-5l-3-2 3-3v-4"
          stroke="var(--foreground)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      {/* Uli fob tag */}
      <g transform="rotate(14 66 56)">
        <rect
          x="56"
          y="46"
          width="30"
          height="42"
          rx="7"
          fill="var(--card)"
          stroke="var(--foreground)"
          strokeWidth="1.75"
        />
        <rect
          x="56"
          y="46"
          width="30"
          height="10"
          rx="4"
          fill="var(--accent)"
        />
        <circle cx="71" cy="51" r="2" fill="var(--primary)" />
        {/* Mini QR */}
        <rect x="62" y="61" width="6" height="6" rx="1" fill="var(--foreground)" />
        <rect x="74" y="61" width="6" height="6" rx="1" fill="var(--foreground)" />
        <rect x="62" y="73" width="6" height="6" rx="1" fill="var(--foreground)" />
        <rect x="71" y="70" width="3" height="3" fill="var(--primary)" />
        <rect x="76" y="75" width="4" height="4" fill="var(--primary)" />
      </g>
    </svg>
  );
}

/**
 * Insulated tumbler / water bottle with a crisp Uli QR sticker applied.
 */
export function TumblerTagIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={cn("size-24 shrink-0", className)}
    >
      {/* Cap loop */}
      <path
        d="M52 20h16a4 4 0 0 1 4 4v5H48v-5a4 4 0 0 1 4-4Z"
        fill="var(--primary)"
        stroke="var(--foreground)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Bottle collar */}
      <rect
        x="43"
        y="29"
        width="34"
        height="8"
        rx="3"
        fill="var(--card)"
        stroke="var(--foreground)"
        strokeWidth="1.75"
      />
      {/* Bottle body */}
      <path
        d="M38 42a5 5 0 0 1 5-5h34a5 5 0 0 1 5 5l-2 52a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8l-2-52Z"
        fill="var(--accent)"
        stroke="var(--foreground)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Subtle highlight stripe */}
      <path
        d="M46 44l1 48"
        stroke="var(--card)"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Stuck-on Uli QR sticker */}
      <rect
        x="48"
        y="53"
        width="26"
        height="30"
        rx="4"
        fill="var(--card)"
        stroke="var(--foreground)"
        strokeWidth="1.75"
      />
      <rect x="53" y="58" width="5" height="5" rx="0.75" fill="var(--foreground)" />
      <rect x="64" y="58" width="5" height="5" rx="0.75" fill="var(--foreground)" />
      <rect x="53" y="69" width="5" height="5" rx="0.75" fill="var(--foreground)" />
      <rect x="61" y="65" width="3" height="3" fill="var(--honey-accent)" />
      <rect x="65" y="70" width="4" height="4" fill="var(--primary)" />
      <path
        d="M53 78h16"
        stroke="var(--muted-foreground)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Printable A4 sticker sheet with dashed cut-line and a honey-highlighted tag.
 */
export function EmptyTagsIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 140 120"
      fill="none"
      aria-hidden="true"
      className={cn("h-24 w-28 shrink-0", className)}
    >
      {/* Back sheet */}
      <rect
        x="34"
        y="16"
        width="74"
        height="90"
        rx="8"
        transform="rotate(4 71 61)"
        fill="var(--accent)"
        stroke="var(--border)"
        strokeWidth="1.75"
      />
      {/* Front printable sheet */}
      <rect
        x="26"
        y="16"
        width="74"
        height="90"
        rx="8"
        fill="var(--card)"
        stroke="var(--foreground)"
        strokeWidth="2"
      />
      {/* Dashed cut grid on sheet */}
      <rect
        x="35"
        y="26"
        width="24"
        height="28"
        rx="3"
        stroke="var(--primary)"
        strokeWidth="1.5"
        strokeDasharray="3 2.5"
        fill="var(--accent)"
        fillOpacity="0.45"
      />
      <rect
        x="67"
        y="26"
        width="24"
        height="28"
        rx="3"
        stroke="var(--honey-accent)"
        strokeWidth="1.75"
        strokeDasharray="3 2.5"
        fill="var(--reward)"
      />
      <rect
        x="35"
        y="62"
        width="24"
        height="28"
        rx="3"
        stroke="var(--border)"
        strokeWidth="1.5"
        strokeDasharray="3 2.5"
      />
      <rect
        x="67"
        y="62"
        width="24"
        height="28"
        rx="3"
        stroke="var(--border)"
        strokeWidth="1.5"
        strokeDasharray="3 2.5"
      />
      {/* Mini QR in top-left sticker */}
      <rect x="40" y="31" width="5" height="5" rx="0.75" fill="var(--foreground)" />
      <rect x="49" y="31" width="5" height="5" rx="0.75" fill="var(--foreground)" />
      <rect x="40" y="40" width="5" height="5" rx="0.75" fill="var(--foreground)" />
      <rect x="49" y="40" width="5" height="5" rx="0.75" fill="var(--primary)" />
      {/* Mini QR in honey sticker */}
      <rect x="72" y="31" width="5" height="5" rx="0.75" fill="var(--foreground)" />
      <rect x="81" y="31" width="5" height="5" rx="0.75" fill="var(--foreground)" />
      <rect x="72" y="40" width="5" height="5" rx="0.75" fill="var(--foreground)" />
      <rect x="81" y="40" width="5" height="5" rx="0.75" fill="var(--honey-accent)" />
      {/* Footer line */}
      <path
        d="M36 98h54"
        stroke="var(--muted-foreground)"
        strokeWidth="1.75"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

/**
 * Warm folded note / anonymous chat card with a honey tag seal.
 */
export function EmptyInboxIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 140 120"
      fill="none"
      aria-hidden="true"
      className={cn("h-24 w-28 shrink-0", className)}
    >
      {/* Back chat bubble */}
      <rect
        x="24"
        y="22"
        width="68"
        height="46"
        rx="12"
        fill="var(--accent)"
        stroke="var(--primary)"
        strokeWidth="1.75"
      />
      <path
        d="M36 39h36M36 49h24"
        stroke="var(--primary)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Front reply card */}
      <rect
        x="44"
        y="48"
        width="74"
        height="50"
        rx="12"
        fill="var(--card)"
        stroke="var(--foreground)"
        strokeWidth="2"
      />
      <path
        d="M58 66h38M58 76h26"
        stroke="var(--foreground)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.75"
      />
      {/* Honey tag seal */}
      <circle
        cx="104"
        cy="54"
        r="11"
        fill="var(--honey-accent)"
        stroke="var(--foreground)"
        strokeWidth="1.75"
      />
      <path
        d="M99.5 54.5l3 3 6-6"
        stroke="var(--card)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
