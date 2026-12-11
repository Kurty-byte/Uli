import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import {
  AlertCircle,
  CircleSlash,
  Eye,
  Gift,
  Info,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import { recordTagScanAndNotify } from "@/lib/chat/data";
import { isConversationIdleExpired } from "@/lib/chat/expiration";
import { expireConversationIfIdle } from "@/lib/chat/expiration-server";
import {
  finderConversationCookieName,
  finderTagCookieName,
  tokensMatch,
} from "@/lib/chat/finder-cookie";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/logo";
import { ItemPhotoFrame } from "@/components/item-photo-preview";
import { TagSticker } from "@/components/tag-sticker";
import { FinderActions } from "@/components/finder-actions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "You found something",
  robots: { index: false },
};

// DESIGN.md 7.1: one centered column, no nav, no ads.
export default function TagPage({ params }: PageProps<"/t/[code]">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-4">
      <header className="flex items-center justify-between py-2">
        <Logo />
        <Link
          href="/#how-it-works"
          className="inline-flex min-h-11 items-center text-small text-primary underline-offset-4 hover:underline"
        >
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

type FinderItem = {
  id: string;
  name: string;
  ownerMessage: string | null;
  rewardNote: string | null;
  lostAt: string | null;
  photoUrl: string | null;
};

async function TagScreen({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const admin = createAdminClient();

  const { data: tag } = await admin
    .from("tags")
    .select(
      `
      id,
      code,
      status,
      owner_id,
      items (
        id,
        name,
        owner_message,
        reward_note,
        lost_at,
        photo_path
      )
    `,
    )
    .eq("code", code)
    .maybeSingle();

  if (!tag) notFound();

  if (tag.status === "unclaimed") return <ClaimIntro code={tag.code} />;
  if (tag.status === "disabled" || !tag.items) {
    return <DisabledTag code={tag.code} />;
  }

  const supabase = await createClient();
  const photoPath = tag.items.photo_path;
  const [{ data: claimsData }, signedPhoto] = await Promise.all([
    supabase.auth.getClaims(),
    photoPath
      ? admin.storage.from("item-photos").createSignedUrl(photoPath, 3600)
      : null,
  ]);
  const userId = claimsData?.claims?.sub;
  const isOwner = Boolean(userId && tag.owner_id === userId);

  let existingChatHref: string | null = null;

  if (!isOwner) {
    const hdrs = await headers();
    const scan = {
      tagId: tag.id,
      ownerId: tag.owner_id,
      itemId: tag.items.id,
      itemName: tag.items.name,
      cityRaw: hdrs.get("x-vercel-ip-city") ?? hdrs.get("cf-ipcity") ?? null,
      countryRaw:
        hdrs.get("x-vercel-ip-country") ?? hdrs.get("cf-ipcountry") ?? null,
      userAgent: hdrs.get("user-agent"),
    };
    // Log the scan and email the owner after the response, so the finder isn't kept waiting.
    after(() => recordTagScanAndNotify(scan));

    const cookieStore = await cookies();
    const convId = cookieStore.get(finderTagCookieName(tag.code))?.value;
    if (convId) {
      const rawToken = cookieStore.get(
        finderConversationCookieName(convId),
      )?.value;
      if (rawToken) {
        const { data: existingConv } = await admin
          .from("conversations")
          .select("id, status, blocked_at, last_message_at, finder_token_hash")
          .eq("id", convId)
          .eq("tag_id", tag.id)
          .maybeSingle();

        if (
          existingConv &&
          existingConv.status === "open" &&
          !existingConv.blocked_at &&
          tokensMatch(rawToken, existingConv.finder_token_hash)
        ) {
          if (
            isConversationIdleExpired({
              status: existingConv.status,
              lastMessageAt: existingConv.last_message_at,
            })
          ) {
            const result = await expireConversationIfIdle(existingConv.id, {
              status: existingConv.status,
              last_message_at: existingConv.last_message_at,
            });
            if (!result.expired) {
              existingChatHref = `/c/${existingConv.id}`;
            }
          } else {
            existingChatHref = `/c/${existingConv.id}`;
          }
        }
      }
    }
  }

  const photoUrl = signedPhoto?.data?.signedUrl ?? null;

  const item: FinderItem = {
    id: tag.items.id,
    name: tag.items.name,
    ownerMessage: tag.items.owner_message,
    rewardNote: tag.items.reward_note,
    lostAt: tag.items.lost_at,
    photoUrl,
  };

  return (
    <FinderView
      code={tag.code}
      item={item}
      isOwnerPreview={isOwner}
      existingChatHref={existingChatHref}
      turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? ""}
    />
  );
}

function FinderView({
  code,
  item,
  isOwnerPreview,
  existingChatHref,
  turnstileSiteKey,
}: {
  code: string;
  item: FinderItem;
  isOwnerPreview: boolean;
  existingChatHref: string | null;
  turnstileSiteKey: string;
}) {
  if (!item.lostAt) {
    return (
      <>
        {isOwnerPreview && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-md border bg-card p-3 text-small text-muted-foreground"
          >
            <Eye
              aria-hidden="true"
              strokeWidth={1.75}
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            <span>
              You&apos;re previewing your own tag. Scans aren&apos;t logged when
              signed in as the owner.
            </span>
          </p>
        )}
        <div className="flex flex-1 flex-col justify-center gap-6">
          <div
            role="status"
            className="flex flex-col gap-5 rounded-xl border bg-card p-6 shadow-sm dark:shadow-none"
          >
            <Info
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-10 text-primary"
            />
            <h1 className="text-h1">
              This item hasn&apos;t been reported as lost.
            </h1>
            <Button asChild size="lg" className="w-full">
              <Link href="/">Go back</Link>
            </Button>
          </div>
          <TrustNote code={code} />
        </div>
      </>
    );
  }

  return (
    <>
      {isOwnerPreview && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-md border bg-card p-3 text-small text-muted-foreground"
        >
          <Eye
            aria-hidden="true"
            strokeWidth={1.75}
            className="mt-0.5 size-4 shrink-0 text-primary"
          />
          <span>
            You&apos;re previewing your own tag. Scans aren&apos;t logged when
            signed in as the owner.
          </span>
        </p>
      )}
      <p
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-lost-foreground/25 bg-lost p-4 text-lost-foreground"
      >
        <span
          aria-hidden="true"
          className="relative mt-1.5 flex size-2 shrink-0"
        >
          <span className="animate-lost-pulse absolute inline-flex size-full rounded-full bg-lost-foreground/50" />
          <span className="relative inline-flex size-2 rounded-full bg-lost-foreground" />
        </span>
        <AlertCircle
          aria-hidden="true"
          strokeWidth={1.75}
          className="mt-0.5 size-5 shrink-0"
        />
        <span>The owner has reported this item as lost.</span>
      </p>
      <div className="overflow-hidden rounded-xl border border-t-2 border-t-lost-foreground/65 bg-card shadow-sm ring-1 ring-inset ring-white/60 dark:ring-white/[0.04] dark:shadow-none">
        {/* The trust line leads: it is what a finder reads first. */}
        <div className="flex items-center gap-3 border-b border-dashed bg-surface-warm/70 px-5 py-3.5">
          <TagSticker code={code} variant="mark" className="size-11 shrink-0" />
          <p className="text-small font-medium text-foreground">
            You found something that belongs to someone. Help them get it back.
          </p>
        </div>
        <div className="flex flex-col gap-4 p-5">
          <h1 className="text-h1">{item.name}</h1>
          {item.photoUrl && (
            <ItemPhotoFrame src={item.photoUrl} name={item.name} />
          )}
          {item.ownerMessage && (
            <p className="border-l-2 border-primary/40 pl-3.5 text-body-lg">
              “{item.ownerMessage}”
            </p>
          )}
          {item.rewardNote && (
            <p className="flex items-center gap-2 rounded-lg bg-reward p-3.5 font-medium text-reward-foreground">
              <Gift
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-5 shrink-0"
              />
              Reward offered: {item.rewardNote}
            </p>
          )}
        </div>
      </div>
      <FinderActions
        tagCode={code}
        existingChatHref={existingChatHref}
        isOwnerPreview={isOwnerPreview}
        turnstileSiteKey={turnstileSiteKey}
      />
      <p className="flex items-start gap-2.5 rounded-xl border border-primary/15 bg-accent/65 p-4 text-small text-accent-foreground">
        <ShieldCheck
          aria-hidden="true"
          strokeWidth={1.75}
          className="size-5 shrink-0"
        />
        Your contact details stay private. No app or account needed.
      </p>
      <TrustNote code={code} />
    </>
  );
}

function ClaimIntro({ code }: { code: string }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-6">
      <div className="flex flex-col gap-5 rounded-xl border bg-card p-6 shadow-sm dark:shadow-none">
        <p className="text-small font-medium text-muted-foreground">
          Step 1 of 4
        </p>
        <ScanLine
          aria-hidden="true"
          strokeWidth={1.75}
          className="size-10 text-primary"
        />
        <div className="flex flex-col gap-2">
          <h1 className="text-h1">This tag isn’t linked yet.</h1>
          <p className="text-muted-foreground">
            If this is your tag, claim it and name the item. If you found it on
            something, the owner hasn’t set it up yet.
          </p>
        </div>
        <Button asChild size="lg" className="w-full">
          <Link href={`/claim/${code}`}>Claim this tag</Link>
        </Button>
      </div>
      <TrustNote code={code} />
    </div>
  );
}

function DisabledTag({ code }: { code: string }) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-6">
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-6 shadow-sm dark:shadow-none">
        <CircleSlash
          aria-hidden="true"
          strokeWidth={1.75}
          className="size-10 text-muted-foreground"
        />
        <h1 className="text-h1">This tag is turned off.</h1>
        <p className="text-muted-foreground">
          The owner no longer uses this tag. If you found an item, hand it to a
          guard post or a store nearby.
        </p>
      </div>
      <TrustNote code={code} />
    </div>
  );
}

function TrustNote({ code }: { code: string }) {
  return (
    <p className="mt-auto pt-4 text-center text-small text-muted-foreground">
      You scanned Uli tag{" "}
      <span className="font-medium tracking-wide text-foreground">{code}</span>.
      <br />
      uli.vercel.app ·{" "}
      <Link
        href="/#how-it-works"
        className="underline underline-offset-4 hover:text-foreground"
      >
        How it works
      </Link>
    </p>
  );
}

function FinderSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <Skeleton className="h-14 w-full rounded-xl" />
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="flex items-center gap-3 border-b border-dashed bg-surface-warm/70 px-5 py-3.5">
          <Skeleton className="size-11 shrink-0 rounded-sm" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="flex flex-col gap-4 p-5">
          <Skeleton className="h-9 w-2/3" />
          <Skeleton className="h-5 w-5/6" />
        </div>
      </div>
      <Skeleton className="h-14 w-full rounded-md" />
      <Skeleton className="h-14 w-full rounded-md" />
      <Skeleton className="h-12 w-full rounded-xl" />
    </div>
  );
}
