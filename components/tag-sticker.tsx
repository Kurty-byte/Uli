import { cn } from "@/lib/utils";

const N = 21; // modules per side, like a version-1 QR

const isFinder = (x: number, y: number) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);

// Decorative QR-style pattern seeded from the code, so each tag looks different. It does not scan.
function modulePath(code: string) {
  let s = 1;
  for (const c of code) s = (Math.imul(s, 31) + c.charCodeAt(0)) >>> 0 || 1;
  let d = "";
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (isFinder(x, y)) continue;
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      if (s % 100 < 45) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return d;
}

function finder(x: number, y: number) {
  return `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
}

const FINDERS = finder(0, 0) + finder(N - 7, 0) + finder(0, N - 7);

/**
 * The printed sticker (DESIGN.md 7.6), drawn on screen. Always black on white,
 * in both themes, because that is what the real sticker looks like.
 * `mark` shows the QR alone, for small spots where the code text would not fit.
 */
export function TagSticker({
  code,
  variant = "full",
  siteUrl,
  interactive = false,
  className,
}: {
  code: string;
  variant?: "full" | "mark";
  siteUrl?: string;
  interactive?: boolean;
  className?: string;
}) {
  const qr = (
    <svg viewBox={`-1 -1 ${N + 2} ${N + 2}`} className="block w-full" aria-hidden="true" shapeRendering="crispEdges">
      <path d={FINDERS} fillRule="evenodd" fill="currentColor" />
      <path d={modulePath(code)} fill="currentColor" />
    </svg>
  );

  if (variant === "mark") {
    return <span className={cn("block shrink-0 rounded-sm bg-white p-1 text-black ring-1 ring-border", className)}>{qr}</span>;
  }

  const displayUrl = (
    siteUrl ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "https://uli.vercel.app"
  )
    .trim()
    .replace(/\/+$/, "");

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 rounded-md bg-white p-3 text-black shadow-[var(--shadow-sticker)] ring-1 ring-black/8",
        interactive &&
          "transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:rotate-0",
        className,
      )}
    >
      <p className="w-full truncate text-center text-[11px] leading-tight font-medium text-neutral-700">
        {displayUrl}
      </p>
      {qr}
      <p className="font-mono text-code">{code}</p>
      <p className="whitespace-nowrap text-caption">Scan to return · uli</p>
    </div>
  );
}
