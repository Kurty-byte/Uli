import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { formatWhen, getItem, tagsForItem } from "@/lib/demo-data";
import { EditItemDialog } from "@/components/item-form-dialog";
import { LostModeSwitch } from "@/components/dashboard-actions";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Edit item" };

export default function ItemPage({ params }: PageProps<"/dashboard/items/[id]">) {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Link href="/dashboard" className="inline-flex min-h-11 w-fit items-center gap-2 text-small text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden="true" strokeWidth={1.75} className="size-4" />
        Back to tags
      </Link>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <ItemDetail params={params} />
      </Suspense>
    </div>
  );
}

async function ItemDetail({ params }: { params: Promise<{ id: string }> }) {
  const item = getItem((await params).id);
  if (!item) notFound();
  const itemTags = tagsForItem(item.id);

  return (
    <>
      <div className="flex flex-col gap-3">
        <h1 className="text-h1">{item.name}</h1>
        <StatusBadge status={item.lostAt ? "lost" : "active"} />
      </div>

      <Card>
        <CardContent>
          <LostModeSwitch itemName={item.name} defaultOn={!!item.lostAt} />
          <p className="text-small text-muted-foreground">
            Lost mode shows a “reported lost” banner and your reward note on every tag linked to this item.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Item details</CardTitle>
          <CardAction>
            <EditItemDialog item={item} />
          </CardAction>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <dt className="text-small text-muted-foreground">Item name</dt>
              <dd className="text-body font-medium text-foreground">{item.name}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-small text-muted-foreground">Message to the finder</dt>
              <dd className="text-body text-foreground">
                {item.ownerMessage || <span className="text-muted-foreground">None set</span>}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-small text-muted-foreground">Reward note</dt>
              <dd className="text-body text-foreground">
                {item.rewardNote || <span className="text-muted-foreground">None set</span>}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Linked tags</CardTitle></CardHeader>
        <CardContent>
          <ul className="divide-y">
            {itemTags.map((tag) => (
              <li key={tag.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="flex flex-col gap-1">
                  <span className="font-mono">{tag.code}</span>
                  <span className="text-small text-muted-foreground">Last scan: {formatWhen(tag.lastScanAt)}</span>
                </div>
                <Link
                  href={`/t/${tag.code}`}
                  className="inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-primary hover:underline"
                >
                  See what finders see
                  <ExternalLink aria-hidden="true" strokeWidth={1.75} className="size-4" />
                </Link>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
