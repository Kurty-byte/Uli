import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertCircle, CircleSlash, Gift, ScanLine, ShieldCheck } from "lucide-react";
import { conversations, getItem, getTagByCode, type Item } from "@/lib/demo-data";
import { Logo } from "@/components/logo";
import { TagSticker } from "@/components/tag-sticker";
import { FinderActions } from "@/components/finder-actions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "You found something",
  robots: { index: false },
};

// DESIGN.md 7.1: one centered column, no nav, no ads. Tag codes are never shown in font-mono here.
export default function TagPage({ params }: PageProps<"/t/[code]">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-4">
      <header className="flex items-center justify-between py-2">
        <Logo />
        <Link href="/#for-finders" className="inline-flex min-h-11 items-center text-small text-primary underline-offset-4 hover:underline">
          What is this?
        </Link>
      </header>
      <main className="flex flex-1 flex-col gap-6 pt-2 pb-8">
        <Suspense fallback={<FinderSkeleton />}>
          <TagScreen params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function TagScreen({ params }: { params: Promise<{ code: string }> }) {
  const tag = getTagByCode((await params).code);
  if (!tag) notFound();

  if (tag.status === "unclaimed") return <ClaimIntro code={tag.code} />;
  const item = getItem(tag.itemId!);
  if (tag.status === "disabled" || !item) return <DisabledTag code={tag.code} />;

  const chat = conversations.find((c) => c.tagCode === tag.code) ?? conversations[0];
  return <FinderView code={tag.code} item={item} chatHref={`/c/${chat.id}?as=finder`} />;
}

function FinderView({ code, item, chatHref }: { code: string; item: Item; chatHref: string }) {
  return (
    <>
      {item.lostAt && (
        <p role="status" className="flex items-start gap-2 rounded-md bg-lost p-4 text-lost-foreground">
          <AlertCircle aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-5 shrink-0" />
          The owner has reported this item as lost.
        </p>
      )}
      <div className="flex flex-col gap-3">
        {/* The trust line leads: it is what a finder reads first. */}
        <div className="flex items-center gap-3">
          <TagSticker code={code} variant="mark" className="size-11" />
          <p className="font-medium">You found something that belongs to someone. Help them get it back.</p>
        </div>
        <h1 className="text-h1">{item.name}</h1>
        {item.ownerMessage && <p className="text-body-lg">“{item.ownerMessage}”</p>}
      </div>
      {item.rewardNote && (
        <p className="flex items-center gap-2 rounded-md bg-reward p-4 font-medium text-reward-foreground">
          <Gift aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0" />
          Reward offered: {item.rewardNote}
        </p>
      )}
      <FinderActions chatHref={chatHref} />
      <p className="flex items-start gap-2 rounded-md bg-accent p-4 text-small text-accent-foreground">
        <ShieldCheck aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0" />
        Your contact details stay private. No app or account needed.
      </p>
      <TrustNote code={code} />
    </>
  );
}

function ClaimIntro({ code }: { code: string }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-6">
      <p className="text-small font-medium text-muted-foreground">Step 1 of 4</p>
      <ScanLine aria-hidden="true" strokeWidth={1.75} className="size-10 text-primary" />
      <div className="flex flex-col gap-2">
        <h1 className="text-h1">This tag isn’t linked yet.</h1>
        <p className="text-muted-foreground">
          If this is your tag, claim it and name the item. If you found it on something, the owner hasn’t set it up yet.
        </p>
      </div>
      <Button asChild size="lg" className="w-full">
        <Link href={`/claim/${code}`}>Claim this tag</Link>
      </Button>
      <TrustNote code={code} />
    </div>
  );
}

function DisabledTag({ code }: { code: string }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-4">
      <CircleSlash aria-hidden="true" strokeWidth={1.75} className="size-10 text-muted-foreground" />
      <h1 className="text-h1">This tag is turned off.</h1>
      <p className="text-muted-foreground">The owner no longer uses this tag. If you found an item, hand it to a guard post or a store nearby.</p>
      <TrustNote code={code} />
    </div>
  );
}

function TrustNote({ code }: { code: string }) {
  return (
    <p className="mt-auto pt-4 text-center text-small text-muted-foreground">
      You scanned Uli tag <span className="font-medium tracking-wide text-foreground">{code}</span>.
      <br />
      uli.vercel.app ·{" "}
      <Link href="/#how-it-works" className="underline underline-offset-4 hover:text-foreground">How it works</Link>
    </p>
  );
}

function FinderSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}
