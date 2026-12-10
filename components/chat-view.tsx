"use client";

// shortcut: messages live in local state; swap for Supabase Realtime later.
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Camera, CircleCheck, MapPin, SendHorizontal, ShieldCheck, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Conversation, Message } from "@/lib/demo-data";
import { formatWhen } from "@/lib/demo-data";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Viewer = Message["sender"];

export function ChatView({ conversation, itemName, viewer }: { conversation: Conversation; itemName: string; viewer: Viewer }) {
  const [messages, setMessages] = useState(conversation.messages);
  const [draft, setDraft] = useState("");
  const [returned, setReturned] = useState(conversation.status === "returned");
  const [tipOpen, setTipOpen] = useState(true);
  const other = viewer === "owner" ? "Finder" : "Owner";

  function send(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    setMessages((m) => [...m, { id: crypto.randomUUID(), sender: viewer, body: draft.trim(), at: new Date().toISOString() }]);
    setDraft("");
  }

  return (
    <div className="mx-auto flex h-dvh w-full max-w-[480px] flex-col">
      <header className="flex items-center gap-2 border-b bg-card px-2 py-2">
        {viewer === "owner" && (
          <Button asChild variant="ghost" size="icon-sm" aria-label="Back to messages">
            <Link href="/dashboard/messages"><ArrowLeft aria-hidden="true" strokeWidth={1.75} /></Link>
          </Button>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 px-2">
          <h1 className="truncate text-h4">{itemName}</h1>
          <StatusBadge status={returned ? "returned" : "active"} />
        </div>
        {viewer === "owner" && !returned && (
          <Button
            variant="secondary"
            size="sm"
            className="h-11"
            aria-label="Mark as returned"
            onClick={() => {
              setReturned(true);
              toast.success("Marked as returned. Thanks for using Uli!");
            }}
          >
            <CircleCheck aria-hidden="true" strokeWidth={1.75} />
            <span className="sm:hidden">Returned</span>
            <span className="hidden sm:inline">Mark as returned</span>
          </Button>
        )}
      </header>

      {tipOpen && (
        <div className="flex items-start gap-2 bg-warning px-4 py-2 text-small text-warning-foreground">
          <ShieldCheck aria-hidden="true" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0" />
          <p className="flex-1">Meet in a public place, like a guard post or a store.</p>
          <button
            type="button"
            onClick={() => setTipOpen(false)}
            aria-label="Dismiss safety tip"
            className="-m-2 inline-flex size-11 items-center justify-center rounded-md"
          >
            <X aria-hidden="true" strokeWidth={1.75} className="size-4" />
          </button>
        </div>
      )}

      <ol role="log" aria-live="polite" aria-label="Messages" className="flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-4 [scroll-padding-bottom:5rem]">
        {messages.map((m) => {
          const mine = m.sender === viewer;
          return (
            <li key={m.id} className={cn("flex max-w-[80%] flex-col gap-1", mine ? "self-end items-end" : "self-start items-start")}>
              <span className="sr-only">{mine ? "You" : other}:</span>
              <div
                className={cn(
                  "rounded-2xl px-4 py-2.5",
                  mine ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm border bg-card text-foreground"
                )}
              >
                {m.location ? (
                  <span className="flex flex-col gap-1">
                    <span className="flex items-center gap-1.5 font-medium">
                      <MapPin aria-hidden="true" strokeWidth={1.75} className="size-4" />
                      Shared location
                    </span>
                    <a
                      href={`https://maps.google.com/?q=${m.location.lat},${m.location.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4"
                    >
                      Open in Maps
                    </a>
                  </span>
                ) : (
                  m.body
                )}
              </div>
              <span className="text-small text-muted-foreground">
                {mine ? "You" : other} · {formatWhen(m.at)}
              </span>
            </li>
          );
        })}
      </ol>

      <form onSubmit={send} className="flex items-center gap-2 border-t bg-card px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Add a photo" onClick={() => toast.info("Photo upload is coming soon.")}>
          <Camera aria-hidden="true" strokeWidth={1.75} />
        </Button>
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Share my location" onClick={() => toast.info("Location sharing is coming soon.")}>
          <MapPin aria-hidden="true" strokeWidth={1.75} />
        </Button>
        <label htmlFor="chat-input" className="sr-only">Write a message</label>
        <Input id="chat-input" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} placeholder="Write a message" autoComplete="off" />
        <Button type="submit" size="icon" aria-label="Send" disabled={!draft.trim()}>
          <SendHorizontal aria-hidden="true" strokeWidth={1.75} />
        </Button>
      </form>
    </div>
  );
}
