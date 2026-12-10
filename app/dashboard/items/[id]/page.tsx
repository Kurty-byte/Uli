import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, ExternalLink } from "lucide-react";
import { requireUser } from "@/lib/profile/data";
import { getItemDetail } from "@/lib/tags/data";
import { formatWhen } from "@/lib/tags/types";
import { cn } from "@/lib/utils";
import { LostModeSwitch } from "@/components/dashboard-actions";
import { EditItemDialog } from "@/components/item-form-dialog";
import { ItemPhotoFrame } from "@/components/item-photo-preview";
import { StatusBadge } from "@/components/status-badge";
import { DeleteItemDialog } from "@/components/tags/delete-item-dialog";
import {
  TagPdfDownloadButton,
  TagQrPreviewButton,
} from "@/components/tags/qr-sticker-preview";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Item details" };

function ItemDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-64 w-full rounded-xl" />
      <Skeleton className="h-44 w-full rounded-xl" />
      <Skeleton className="h-36 w-full rounded-xl" />
    </div>
  );
}

export default function ItemPage({ params }: PageProps<"/dashboard/items/[id]">) {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Link
        href="/dashboard"
        className="inline-flex min-h-11 w-fit items-center gap-2 text-small text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="size-4" />
        Back to tags
      </Link>
      <Suspense fallback={<ItemDetailSkeleton />}>
        <ItemDetail params={params} />
      </Suspense>
    </div>
  );
}

async function ItemDetail({ params }: { params: Promise<{ id: string }> }) {
  const [user, item] = await Promise.all([
    requireUser(),
    getItemDetail((await params).id),
  ]);
  if (!item) notFound();

  const hasActiveTag = item.tags.some((t) => t.status === "active");

  return (
    <>
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-h1 font-semibold tracking-tight">
          {item.name}
        </h1>
        <div>
          <StatusBadge
            status={
              item.lostAt
                ? "lost"
                : hasActiveTag
                  ? "active"
                  : "disabled"
            }
          />
        </div>
      </div>

      <Card className={cn(item.lostAt && "border-lost-foreground/30 bg-lost/40")}>
        <CardContent className="flex flex-col gap-1.5">
          <LostModeSwitch
            itemId={item.id}
            itemName={item.name}
            defaultOn={Boolean(item.lostAt)}
          />
          <p className="text-small text-muted-foreground">
            Lost mode shows a “reported lost” banner and your reward note on
            every tag linked to this item.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Item details</CardTitle>
          <CardAction>
            <EditItemDialog userId={user.id} item={item} />
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {item.photoUrl && (
            <ItemPhotoFrame src={item.photoUrl} name={item.name} />
          )}
          <dl className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <dt className="text-small text-muted-foreground">Item name</dt>
              <dd className="text-body font-medium text-foreground">
                {item.name}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-small text-muted-foreground">
                Message to the finder
              </dt>
              <dd className="text-body text-foreground">
                {item.ownerMessage || (
                  <span className="text-muted-foreground">None set</span>
                )}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-small text-muted-foreground">Reward note</dt>
              <dd className="text-body text-foreground">
                {item.rewardNote ? (
                  <span className="inline-flex w-fit rounded-sm bg-reward px-2.5 py-1 text-small font-medium text-reward-foreground">
                    {item.rewardNote}
                  </span>
                ) : (
                  <span className="text-muted-foreground">None set</span>
                )}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Linked tags</CardTitle>
        </CardHeader>
        <CardContent>
          {item.tags.length === 0 ? (
            <p className="text-small text-muted-foreground">
              No tags are linked to this item right now.
            </p>
          ) : (
            <ul className="divide-y">
              {item.tags.map((tag) => (
                <li
                  key={tag.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <TagQrPreviewButton
                      tagId={tag.id}
                      code={tag.code}
                      itemName={item.name}
                    />
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono">{tag.code}</span>
                        <StatusBadge status={tag.displayStatus} />
                      </div>
                      <span className="text-small text-muted-foreground">
                        Last scan: {formatWhen(tag.lastScanAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button asChild variant="secondary" size="sm" className="min-h-11">
                      <a href={`/api/tags/${tag.id}/sticker?format=png`} download>
                        <Download aria-hidden="true" strokeWidth={1.75} />
                        PNG
                      </a>
                    </Button>
                    <TagPdfDownloadButton
                      tagId={tag.id}
                      code={tag.code}
                      itemName={item.name}
                    />
                    {tag.status === "active" && (
                      <Link
                        href={`/t/${tag.code}`}
                        className="inline-flex min-h-11 items-center gap-1.5 px-2 text-small font-medium text-primary hover:underline"
                      >
                        See what finders see
                        <ExternalLink
                          aria-hidden="true"
                          strokeWidth={1.75}
                          className="size-4"
                        />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-destructive">Danger zone</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-small text-muted-foreground">
            Permanently delete this item, its photo, its linked tags, and any
            chats on those tags.
          </p>
          <div className="w-fit">
            <DeleteItemDialog
              itemId={item.id}
              itemName={item.name}
              tagCount={item.tags.length}
              redirectAfterDelete
            />
          </div>
        </CardContent>
      </Card>
    </>
  );
}
