import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";
import { FinderLookupCard } from "@/components/landing/finder-lookup-card";

export const metadata: Metadata = {
  title: "Found something?",
  description:
    "Found an item with an Uli sticker? Scan the sticker, upload a photo of it, or type its code to message the owner. No app or account needed.",
  alternates: { canonical: "/found" },
};

// DESIGN.md 7.1: finder screens are one centered column, max 480px.
export default function FoundPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-4">
      <header className="flex items-center justify-between py-2">
        <Logo />
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-small text-primary underline-offset-4 hover:underline"
        >
          What is Uli?
        </Link>
      </header>
      <main className="flex flex-1 flex-col gap-6 pt-6 pb-10">
        <div className="flex flex-col gap-3">
          <h1 className="font-display text-h1 font-semibold tracking-tight">
            Found something with an Uli sticker?
          </h1>
          <p className="text-muted-foreground">
            Scan the sticker with your phone camera, upload a photo of it, or
            type the short code printed under it. You can message the owner
            right away. You don&apos;t need an account, and your number stays
            private.
          </p>
        </div>
        <FinderLookupCard />
        <p className="flex items-start gap-2.5 rounded-r-md border-l-2 border-honey-accent bg-surface-warm p-4 text-small text-foreground">
          <ShieldCheck
            aria-hidden="true"
            strokeWidth={1.75}
            className="mt-0.5 size-5 shrink-0 text-primary"
          />
          <span>
            When you return the item, meet in a public place like a guard post
            or a store.
          </span>
        </p>
      </main>
    </div>
  );
}
