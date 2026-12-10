import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MessageCircle } from "lucide-react";
import { conversations, formatWhen, getItem } from "@/lib/demo-data";
import { StatusBadge } from "@/components/status-badge";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h1">Messages</h1>
        <p className="text-muted-foreground">Chats with people who found your things. Names and numbers stay hidden.</p>
      </div>

      {conversations.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-md border bg-card p-8 text-center">
          <MessageCircle aria-hidden="true" strokeWidth={1.75} className="size-6 text-muted-foreground" />
          <h2 className="text-h4">No messages yet</h2>
          <p className="text-muted-foreground">When someone scans your tag and writes, it shows up here.</p>
        </div>
      ) : (
        <ul className="divide-y overflow-hidden rounded-md border bg-card shadow-sm dark:shadow-none">
          {conversations.map((c) => {
            const last = c.messages.at(-1)!;
            return (
              <li key={c.id}>
                <Link href={`/c/${c.id}`} className="flex min-h-11 items-center gap-4 p-4 transition-colors hover:bg-muted sm:px-6">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={c.unread ? "text-h4" : "text-h4 font-normal"}>{getItem(c.itemId)?.name}</span>
                      {c.status === "returned" && <StatusBadge status="returned" />}
                      {c.unread && <span className="sr-only">Unread.</span>}
                    </div>
                    <p className="truncate text-small text-muted-foreground">
                      {last.sender === "owner" ? "You: " : "Finder: "}
                      {last.location ? "Shared location" : last.body}
                    </p>
                  </div>
                  <span className="shrink-0 text-small text-muted-foreground">{formatWhen(last.at)}</span>
                  {c.unread && <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-primary" />}
                  <ChevronRight aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
