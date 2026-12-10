import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, Package } from "lucide-react";
import { getOwnerConversations } from "@/lib/chat/data";
import { isConversationAutoExpired } from "@/lib/chat/expiration";
import { formatWhen } from "@/lib/tags/types";
import { cn } from "@/lib/utils";
import { EmptyInboxIllustration } from "@/components/illustrations";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Messages" };

async function MessagesList() {
  const conversations = await getOwnerConversations();

  if (conversations.length === 0) {
    return (
      <div className="relative flex flex-col items-center gap-3 overflow-hidden rounded-xl border bg-card p-8 text-center shadow-sm sm:p-10 dark:shadow-none">
        <EmptyInboxIllustration className="h-24 w-28" />
        <h2 className="font-display text-h3 font-semibold">No messages yet</h2>
        <p className="max-w-[44ch] text-muted-foreground">
          When someone scans your tag and writes, their message shows up here.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-sm dark:shadow-none">
      {conversations.map((c) => (
        <li key={c.id}>
          <Link
            href={`/c/${c.id}`}
            className={cn(
              "flex min-h-11 items-center gap-4 p-4 transition-colors hover:bg-surface-warm sm:px-6",
              c.unread && "border-l-2 border-l-primary bg-accent/25",
            )}
          >
            {c.itemPhotoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={c.itemPhotoUrl}
                alt={c.itemName}
                className="size-10 shrink-0 rounded-md border object-cover"
              />
            ) : (
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-muted-foreground">
                <Package
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-5"
                />
              </span>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={c.unread ? "text-h4" : "text-h4 font-normal"}>
                  {c.itemName}
                </span>
                {c.status === "returned" && <StatusBadge status="returned" />}
                {isConversationAutoExpired({
                  status: c.status,
                  blocked: c.blocked,
                }) && <StatusBadge status="expired" />}
                {c.blocked && <StatusBadge status="disabled" />}
                {c.unread && <span className="sr-only">Unread.</span>}
              </div>
              <p className="truncate text-small text-muted-foreground">
                {c.lastMessageSender === "owner" ? "You: " : "Finder: "}
                {c.lastMessagePreview}
              </p>
            </div>
            <span className="shrink-0 text-small text-muted-foreground">
              {formatWhen(c.lastMessageAt)}
            </span>
            {c.unread && (
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-full bg-primary"
              />
            )}
            <ChevronRight
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-5 shrink-0 text-muted-foreground"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function MessagesSkeleton() {
  return (
    <div className="divide-y overflow-hidden rounded-xl border bg-card shadow-sm dark:shadow-none" aria-hidden="true">
      {[1, 2].map((i) => (
        <div key={i} className="flex items-center gap-4 p-4 sm:px-6">
          <Skeleton className="size-10 rounded-md" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

export default function MessagesPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-h1 font-semibold tracking-tight">
          Messages
        </h1>
        <p className="text-muted-foreground">
          Chats with people who found your things. Names and numbers stay
          hidden.
        </p>
      </div>

      <Suspense fallback={<MessagesSkeleton />}>
        <MessagesList />
      </Suspense>
    </div>
  );
}
