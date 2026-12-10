import type { Metadata } from "next";
import Link from "next/link";
import { Plus, ScanLine } from "lucide-react";
import { formatWhen, getItem, tags, type Tag } from "@/lib/demo-data";
import { StatusBadge, type Status } from "@/components/status-badge";
import { DownloadTagsButton, LostModeSwitch, TagMenu } from "@/components/dashboard-actions";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Your tags" };

function statusOf(tag: Tag): Status {
  if (tag.status !== "active") return tag.status;
  return getItem(tag.itemId!)?.lostAt ? "lost" : "active";
}

export default function DashboardPage() {
  const firstUnclaimed = tags.find((t) => t.status === "unclaimed");
  const rows = tags.map((tag) => ({ tag, item: tag.itemId ? getItem(tag.itemId) : undefined, status: statusOf(tag) }));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-h1">Your tags</h1>
          <p className="text-muted-foreground">Turn on lost mode if you lose something. Finders will see it.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <DownloadTagsButton />
          {firstUnclaimed && (
            <Button asChild variant="secondary">
              <Link href={`/claim/${firstUnclaimed.code}`}>
                <Plus aria-hidden="true" strokeWidth={1.75} />
                Add item
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Mobile: cards */}
      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map(({ tag, item, status }) => (
          <li key={tag.id} className="flex flex-col gap-3 rounded-md border bg-card p-5 shadow-sm dark:shadow-none">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-2">
                <ItemName tag={tag} name={item?.name} />
                <StatusBadge status={status} />
              </div>
              {item && <TagMenu itemId={item.id} itemName={item.name} />}
            </div>
            <dl className="grid grid-cols-2 gap-2 text-small">
              <div>
                <dt className="text-muted-foreground">Tag code</dt>
                <dd className="font-mono">{tag.code}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last scan</dt>
                <dd>{formatWhen(tag.lastScanAt)}</dd>
              </div>
            </dl>
            {item && tag.status === "active" && <LostModeSwitch itemName={item.name} defaultOn={!!item.lostAt} />}
          </li>
        ))}
      </ul>

      {/* Desktop: table */}
      <div className="hidden overflow-hidden rounded-md border bg-card shadow-sm md:block dark:shadow-none">
        <table className="w-full text-left">
          <thead className="border-b bg-muted/50 text-small text-muted-foreground">
            <tr>
              <th scope="col" className="px-6 py-3 font-medium">Item</th>
              <th scope="col" className="px-6 py-3 font-medium">Status</th>
              <th scope="col" className="px-6 py-3 font-medium">Tag code</th>
              <th scope="col" className="px-6 py-3 font-medium">Last scan</th>
              <th scope="col" className="px-6 py-3 font-medium">Lost mode</th>
              <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map(({ tag, item, status }) => (
              <tr key={tag.id}>
                <td className="px-6 py-3"><ItemName tag={tag} name={item?.name} /></td>
                <td className="px-6 py-3"><StatusBadge status={status} /></td>
                <td className="px-6 py-3 font-mono text-small">{tag.code}</td>
                <td className="px-6 py-3 text-small whitespace-nowrap">{formatWhen(tag.lastScanAt)}</td>
                <td className="px-6 py-3">
                  {item && tag.status === "active" ? (
                    <LostModeSwitch itemName={item.name} defaultOn={!!item.lostAt} />
                  ) : (
                    <span className="text-small text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-6 py-3 text-right">{item && <TagMenu itemId={item.id} itemName={item.name} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ItemName({ tag, name }: { tag: Tag; name?: string }) {
  if (!tag.itemId || !name) {
    return (
      <Link href={`/claim/${tag.code}`} className="inline-flex min-h-11 items-center gap-2 text-h4 text-primary hover:underline">
        <ScanLine aria-hidden="true" strokeWidth={1.75} className="size-5" />
        Claim this tag
      </Link>
    );
  }
  return (
    <Link href={`/dashboard/items/${tag.itemId}`} className="inline-flex min-h-11 items-center text-h4 hover:text-primary hover:underline">
      {name}
    </Link>
  );
}
