import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn("inline-flex min-h-11 items-center gap-2 rounded-sm text-primary", className)}
      aria-label="Uli home"
    >
      <Image
        src="/uli-logo-1.svg"
        alt=""
        width={32}
        height={32}
        className="size-8 shrink-0"
        aria-hidden="true"
      />
      <span className="text-h3 lowercase">uli</span>
    </Link>
  );
}
