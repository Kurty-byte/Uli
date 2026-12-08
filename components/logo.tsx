import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  href?: string;
  size?: "default" | "lg";
};

export function Logo({ className, href = "/", size = "default" }: LogoProps) {
  const iconPx = size === "lg" ? 40 : 32;

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-11 items-center gap-2.5 rounded-sm text-primary",
        className,
      )}
      aria-label="Uli home"
    >
      <Image
        src="/uli-logo-1.svg"
        alt=""
        width={iconPx}
        height={iconPx}
        className={cn("shrink-0", size === "lg" ? "size-10" : "size-8")}
        aria-hidden="true"
      />
      <span className={size === "lg" ? "text-h2" : "text-h3"}>Uli</span>
    </Link>
  );
}
