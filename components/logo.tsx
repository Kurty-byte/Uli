import Link from "next/link";
import { cn } from "cn";

// DESIGN.md 5.3: lowercase wordmark plus a rounded tag mark with a house-shaped notch.
export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn("inline-flex min-h-11 items-center gap-2 rounded-sm text-primary", className)}
      aria-label="Uli home"
    >
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path
          d="M5 4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5z"
          fill="currentColor"
        />
        <path d="M12 6.5 8.5 9.5V13h7V9.5z" className="fill-background" />
      </svg>
      <span className="text-h3 lowercase">uli</span>
    </Link>
  );
}
