import Link from "next/link";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { isSignedIn } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export async function HeaderAuthSlot() {
  const signedIn = await isSignedIn();

  if (signedIn) {
    return (
      <Button asChild size="sm" className="min-h-11 px-4">
        <Link href="/dashboard">
          <LayoutDashboard
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-4"
          />
          Dashboard
        </Link>
      </Button>
    );
  }

  return (
    <Button asChild variant="secondary" size="sm" className="min-h-11 px-4">
      <Link href="/sign-in">Sign in</Link>
    </Button>
  );
}

export function HeaderAuthFallback() {
  return <Skeleton className="h-11 w-28 rounded-md" aria-hidden="true" />;
}

export async function HeroPrimaryCtaSlot() {
  const signedIn = await isSignedIn();

  if (signedIn) {
    return (
      <Button asChild size="lg">
        <Link href="/dashboard">
          Go to dashboard
          <ArrowRight
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-5"
          />
        </Link>
      </Button>
    );
  }

  return (
    <Button asChild size="lg">
      <Link href="/sign-up">Create your QR tags</Link>
    </Button>
  );
}

export function HeroPrimaryCtaFallback() {
  return (
    <Skeleton className="h-14 w-full rounded-md sm:w-52" aria-hidden="true" />
  );
}

export async function ClosingCtaSlot() {
  const signedIn = await isSignedIn();

  if (signedIn) {
    return (
      <Button asChild size="lg">
        <Link href="/dashboard">
          Open dashboard
          <ArrowRight
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-5"
          />
        </Link>
      </Button>
    );
  }

  return (
    <>
      <Button asChild size="lg">
        <Link href="/sign-up">Create your QR tags</Link>
      </Button>
      <Button asChild size="lg" variant="secondary">
        <Link href="/sign-in">Sign in</Link>
      </Button>
    </>
  );
}

export function ClosingCtaFallback() {
  return (
    <Skeleton className="h-14 w-full rounded-md sm:w-52" aria-hidden="true" />
  );
}

export async function FooterAuthSlot() {
  const signedIn = await isSignedIn();

  if (signedIn) {
    return (
      <Link
        href="/dashboard"
        className="inline-flex min-h-11 items-center hover:text-foreground"
      >
        Dashboard
      </Link>
    );
  }

  return (
    <Link
      href="/sign-in"
      className="inline-flex min-h-11 items-center hover:text-foreground"
    >
      Sign in
    </Link>
  );
}

export function FooterAuthFallback() {
  return <Skeleton className="h-5 w-16 rounded-sm" aria-hidden="true" />;
}
