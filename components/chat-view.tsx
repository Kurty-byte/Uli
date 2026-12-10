"use client";

import type * as React from "react";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowLeft,
  Camera,
  CircleCheck,
  CircleSlash,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  MoreVertical,
  Package,
  SendHorizontal,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import {
  markConversationRead,
  markConversationReturned,
  reportAndBlockConversation,
} from "@/lib/chat/actions";
import {
  CHAT_IDLE_EXPIRY_DAYS,
  CHAT_RETENTION_DAYS,
  isConversationAutoExpired,
} from "@/lib/chat/expiration";
import type {
  ChatMessageDTO,
  ChatThreadData,
  ConversationStatus,
} from "@/lib/chat/types";
import { checkItemPhotoFile, toItemPhotoWebp } from "@/lib/items/photo";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DrawerFooter } from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  ResponsiveFormModal,
  useIsDesktop,
} from "@/components/ui/responsive-modal";
import { Textarea } from "@/components/ui/textarea";

const GROUP_WINDOW_MS = 5 * 60 * 1000;

function manilaDayKey(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

function formatDayLabel(iso: string): string {
  const key = manilaDayKey(iso);
  const now = new Date();
  const todayKey = manilaDayKey(now.toISOString());
  const yesterdayKey = manilaDayKey(
    new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
  );
  if (key === todayKey) return "Today";
  if (key === yesterdayKey) return "Yesterday";
  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Manila",
  }).format(new Date(iso));
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-PH", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Manila",
  }).format(new Date(iso));
}

function sameTurnGroup(a: ChatMessageDTO, b: ChatMessageDTO): boolean {
  if (a.sender !== b.sender) return false;
  if (manilaDayKey(a.createdAt) !== manilaDayKey(b.createdAt)) return false;
  const diff = Math.abs(
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  return diff <= GROUP_WINDOW_MS;
}

export function ChatView({ thread }: { thread: ChatThreadData }) {
  const router = useRouter();
  const isDesktop = useIsDesktop();
  const [messages, setMessages] = useState<ChatMessageDTO[]>(thread.messages);
  const [status, setStatus] = useState<ConversationStatus>(thread.status);
  const [blocked, setBlocked] = useState(thread.blocked);
  const [thankYouNote, setThankYouNote] = useState(thread.thankYouNote);

  const [draft, setDraft] = useState("");
  const [location, setLocation] = useState<{
    lat: number;
    lng: number;
    accuracy: number | null;
  } | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [sending, setSending] = useState(false);
  const [showScrollLatest, setShowScrollLatest] = useState(false);

  const [tipOpen, setTipOpen] = useState(true);
  const [returnOpen, setReturnOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [blockOpen, setBlockOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollAreaRef = useRef<HTMLOListElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const lastIdRef = useRef<number>(thread.messages.at(-1)?.id ?? 0);
  const nearBottomRef = useRef(true);

  useEffect(() => {
    lastIdRef.current = messages.at(-1)?.id ?? 0;
  }, [messages]);

  useEffect(() => {
    if (nearBottomRef.current) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [draft]);

  function handleScroll() {
    const el = scrollAreaRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const isNear = distFromBottom < 80;
    nearBottomRef.current = isNear;
    setShowScrollLatest(!isNear);
  }

  function scrollToLatest() {
    nearBottomRef.current = true;
    setShowScrollLatest(false);
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  const fetchLatest = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/conversations/${thread.conversationId}/messages?after=${lastIdRef.current}`,
        { cache: "no-store" },
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        status: ConversationStatus;
        blocked: boolean;
        thankYouNote: string | null;
        messages: ChatMessageDTO[];
      };

      setStatus(data.status);
      setBlocked(data.blocked);
      setThankYouNote(data.thankYouNote);

      if (data.messages.length > 0) {
        setMessages((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          const fresh = data.messages.filter((m) => !existingIds.has(m.id));
          return fresh.length > 0 ? [...prev, ...fresh] : prev;
        });
        if (thread.viewer === "owner") {
          void markConversationRead(thread.conversationId);
        }
      }
    } catch {
      // ignore transient poll errors
    }
  }, [thread.conversationId, thread.viewer]);

  // Live updates: Supabase Realtime for owner, visibility-aware 3s polling for finder
  useEffect(() => {
    if (status !== "open" || blocked) return;

    if (thread.viewer === "owner") {
      const supabase = createClient();
      const channel = supabase
        .channel(`chat-${thread.conversationId}-${crypto.randomUUID()}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `conversation_id=eq.${thread.conversationId}`,
          },
          () => {
            void fetchLatest();
          },
        )
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "conversations",
            filter: `id=eq.${thread.conversationId}`,
          },
          () => {
            void fetchLatest();
          },
        )
        .subscribe();

      return () => {
        void supabase.removeChannel(channel);
      };
    }

    let timer: ReturnType<typeof setInterval> | null = null;
    const startPolling = () => {
      if (timer) clearInterval(timer);
      if (document.visibilityState === "visible") {
        timer = setInterval(() => void fetchLatest(), 3000);
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void fetchLatest();
        startPolling();
      } else if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    startPolling();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [thread.conversationId, thread.viewer, status, blocked, fetchLatest]);

  function shareLocation() {
    if (!navigator.geolocation) {
      return toast.error("Your browser can't share location.");
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        setLocation({
          lat: coords.latitude,
          lng: coords.longitude,
          accuracy: Number.isFinite(coords.accuracy) ? coords.accuracy : null,
        });
      },
      () => {
        setLocating(false);
        toast.error("Couldn't get your location.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = checkItemPhotoFile(file);
    if (err) {
      toast.error(err);
      e.target.value = "";
      return;
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function clearPhoto() {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setPhotoFile(null);
    setPhotoPreview(null);
  }

  async function submitMessage() {
    if (!draft.trim() && !location && !photoFile) return;

    setSending(true);
    try {
      const form = new FormData();
      if (draft.trim()) form.set("body", draft.trim());
      if (location) {
        form.set("lat", String(location.lat));
        form.set("lng", String(location.lng));
        if (location.accuracy !== null) {
          form.set("locationAccuracyM", String(location.accuracy));
        }
      }
      if (photoFile) {
        const webp = await toItemPhotoWebp(photoFile);
        form.set(
          "photo",
          new File([webp], "photo.webp", { type: "image/webp" }),
        );
      }

      const res = await fetch(
        `/api/conversations/${thread.conversationId}/messages`,
        {
          method: "POST",
          body: form,
        },
      );

      const data = (await res.json().catch(() => null)) as {
        message?: ChatMessageDTO;
        error?: string;
      } | null;

      if (!res.ok || !data?.message) {
        if (res.status === 403) {
          void fetchLatest();
        }
        toast.error(data?.error ?? "Couldn't send message.");
        return;
      }

      nearBottomRef.current = true;
      setShowScrollLatest(false);
      setMessages((prev) =>
        prev.some((m) => m.id === data.message!.id)
          ? prev
          : [...prev, data.message!],
      );
      setDraft("");
      setLocation(null);
      clearPhoto();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Couldn't send message.",
      );
    } finally {
      setSending(false);
    }
  }

  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void submitMessage();
  }

  function handleTextareaKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (canSend) void submitMessage();
    }
  }

  function handleMarkReturned(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await markConversationReturned(
        thread.conversationId,
        noteDraft,
      );
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      setStatus("returned");
      setThankYouNote(noteDraft.trim() || null);
      setReturnOpen(false);
      toast.success(res.message);
      router.refresh();
    });
  }

  function handleBlock() {
    startTransition(async () => {
      const res = await reportAndBlockConversation(thread.conversationId);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      setStatus("closed");
      setBlocked(true);
      setBlockOpen(false);
      toast.warning(res.message);
      router.refresh();
    });
  }

  const other = thread.viewer === "owner" ? "Finder" : "Owner";
  const isClosed = status !== "open" || blocked;
  const isExpired = isConversationAutoExpired({ status, blocked });
  const canSend =
    !sending && Boolean(draft.trim() || location || photoFile) && !isClosed;
  const itemHref =
    thread.viewer === "owner" && thread.itemId
      ? `/dashboard/items/${thread.itemId}`
      : `/t/${thread.tagCode}`;

  return (
    <div className="relative flex h-dvh w-full flex-col bg-background sm:mx-auto sm:my-4 sm:h-[calc(100dvh-2rem)] sm:max-w-[560px] sm:overflow-hidden sm:rounded-xl sm:border sm:shadow-md dark:sm:shadow-none">
      {/* Header */}
      <header className="flex items-center gap-2 border-b bg-card px-2 py-2.5 sm:px-3">
        {thread.viewer === "owner" && (
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="min-h-11 min-w-11 shrink-0"
            aria-label="Back to messages"
          >
            <Link href="/dashboard/messages">
              <ArrowLeft aria-hidden="true" strokeWidth={1.75} />
            </Link>
          </Button>
        )}

        <Link
          href={itemHref}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-md px-1 py-0.5 transition-colors hover:bg-surface-warm"
        >
          {thread.itemPhotoUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={thread.itemPhotoUrl}
              alt={thread.itemName}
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
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h1 className="truncate text-h4 leading-tight">{thread.itemName}</h1>
            <div>
              <StatusBadge
                status={
                  status === "returned"
                    ? "returned"
                    : isExpired
                      ? "expired"
                      : isClosed
                        ? "disabled"
                        : thread.itemLost
                          ? "lost"
                          : "active"
                }
              />
            </div>
          </div>
        </Link>

        {thread.viewer === "owner" && !isClosed && (
          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="secondary"
              size="sm"
              className="min-h-11"
              aria-label="Mark as returned"
              onClick={() => setReturnOpen(true)}
            >
              <CircleCheck aria-hidden="true" strokeWidth={1.75} />
              <span className="sm:hidden">Returned</span>
              <span className="hidden sm:inline">Mark returned</span>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="min-h-11 min-w-11"
                  aria-label="Chat options"
                >
                  <MoreVertical aria-hidden="true" strokeWidth={1.75} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  variant="destructive"
                  className="min-h-11"
                  onSelect={() => setBlockOpen(true)}
                >
                  <ShieldAlert aria-hidden="true" strokeWidth={1.75} />
                  Report spam &amp; block
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </header>

      {/* Safety tip banner */}
      {tipOpen && !isClosed && (
        <div className="flex items-center gap-2 border-b bg-warning px-4 py-2 text-small text-warning-foreground">
          <ShieldCheck
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-4 shrink-0"
          />
          <p className="flex-1">
            Meet in a public place, like a guard post or a store.
          </p>
          <button
            type="button"
            onClick={() => setTipOpen(false)}
            aria-label="Dismiss safety tip"
            className="-mr-1 inline-flex size-9 items-center justify-center rounded-md hover:bg-black/5"
          >
            <X aria-hidden="true" strokeWidth={1.75} className="size-4" />
          </button>
        </div>
      )}

      {/* Message log */}
      <ol
        ref={scrollAreaRef}
        onScroll={handleScroll}
        role="log"
        aria-live="polite"
        aria-label="Messages"
        className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-4 py-4"
      >
        <li className="mb-4 flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-caption text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="size-3.5 text-primary" />
            Anonymous chat · Names and numbers stay private
          </span>
        </li>

        {messages.map((m, idx) => {
          const prev = idx > 0 ? messages[idx - 1] : null;
          const next = idx < messages.length - 1 ? messages[idx + 1] : null;
          const showDay =
            !prev || manilaDayKey(prev.createdAt) !== manilaDayKey(m.createdAt);
          const groupedWithPrev = Boolean(prev && sameTurnGroup(prev, m));
          const groupedWithNext = Boolean(next && sameTurnGroup(m, next));
          const mine = m.sender === thread.viewer;
          const photoOnly = Boolean(m.photoUrl && !m.body && m.lat === null);

          return (
            <li
              key={m.id}
              className={cn(
                "flex flex-col",
                showDay ? "mt-2" : groupedWithPrev ? "mt-1" : "mt-3.5",
              )}
            >
              {showDay && (
                <div className="my-2 flex justify-center">
                  <span className="rounded-full border bg-surface-warm px-3 py-0.5 text-caption font-medium text-muted-foreground">
                    {formatDayLabel(m.createdAt)}
                  </span>
                </div>
              )}

              <div
                className={cn(
                  "flex max-w-[82%] flex-col gap-1",
                  mine ? "items-end self-end" : "items-start self-start",
                )}
              >
                <span className="sr-only">{mine ? "You" : other}:</span>
                <div
                  className={cn(
                    "overflow-hidden rounded-2xl text-body shadow-xs dark:shadow-none",
                    photoOnly ? "p-1.5" : "px-3.5 py-2.5",
                    mine
                      ? cn(
                          "bg-primary text-primary-foreground",
                          groupedWithNext ? "rounded-br-md" : "rounded-br-sm",
                          groupedWithPrev && "rounded-tr-md",
                        )
                      : cn(
                          "border bg-card text-foreground",
                          groupedWithNext ? "rounded-bl-md" : "rounded-bl-sm",
                          groupedWithPrev && "rounded-tl-md",
                        ),
                  )}
                >
                  {m.photoUrl && (
                    <button
                      type="button"
                      onClick={() => setLightboxUrl(m.photoUrl)}
                      aria-label="View shared photo"
                      className={cn(
                        "block overflow-hidden rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        (m.body || m.lat !== null) && "mb-2",
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={m.photoUrl}
                        alt="Shared photo"
                        className="max-h-56 w-auto rounded-xl object-cover"
                      />
                    </button>
                  )}

                  {m.lat !== null && m.lng !== null && (
                    <div
                      className={cn(
                        "flex items-center gap-3 rounded-xl p-2",
                        mine
                          ? "bg-primary-foreground/10"
                          : "border bg-background/60",
                        m.body && "mb-2",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-lg",
                          mine
                            ? "bg-primary-foreground/15 text-primary-foreground"
                            : "bg-accent text-accent-foreground",
                        )}
                      >
                        <MapPin aria-hidden="true" className="size-4" />
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <span className="text-small font-medium">
                          Shared location
                        </span>
                        {m.locationAccuracyM !== null && (
                          <span className="text-caption opacity-80">
                            Within ~{Math.round(m.locationAccuracyM)}m
                          </span>
                        )}
                        <a
                          href={`https://maps.google.com/?q=${m.lat},${m.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 inline-flex items-center gap-1 text-caption font-medium underline underline-offset-4"
                        >
                          Open in Maps
                          <ExternalLink aria-hidden="true" className="size-3" />
                        </a>
                      </div>
                    </div>
                  )}

                  {m.body && (
                    <p className="leading-relaxed break-words whitespace-pre-wrap">
                      {m.body}
                    </p>
                  )}
                </div>

                {!groupedWithNext && (
                  <span className="px-1 text-caption text-muted-foreground">
                    {mine ? "You" : other} · {formatTime(m.createdAt)}
                  </span>
                )}
              </div>
            </li>
          );
        })}
        <div ref={listEndRef} />
      </ol>

      {/* Scroll-to-latest pill */}
      {showScrollLatest && (
        <div className="pointer-events-none absolute inset-x-0 bottom-20 z-20 flex justify-center">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={scrollToLatest}
            className="pointer-events-auto min-h-10 rounded-full border px-3 shadow-md"
          >
            <ArrowDown aria-hidden="true" className="size-4" />
            Latest
          </Button>
        </div>
      )}

      {/* Closed banner OR Composer */}
      {isClosed ? (
        <div className="border-t bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {status === "returned" ? (
            <div className="flex flex-col gap-2.5 rounded-xl border border-success-foreground/25 bg-success/55 p-4 text-success-foreground">
              <p className="flex items-center gap-2 font-medium">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground">
                  <CircleCheck
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4"
                  />
                </span>
                This item was marked as returned.
              </p>
              {thankYouNote && (
                <p className="rounded-md bg-card/85 px-3 py-2 text-small text-foreground">
                  Owner&apos;s note: “{thankYouNote}”
                </p>
              )}
              <p className="text-caption opacity-85">
                Messages and photos are deleted {CHAT_RETENTION_DAYS} days after
                closing.
              </p>
            </div>
          ) : isExpired ? (
            <div className="flex flex-col gap-1 rounded-md border bg-muted/40 p-4 text-small text-muted-foreground">
              <p className="flex items-center gap-2 font-medium text-foreground">
                <Clock
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-4 shrink-0"
                />
                This chat expired after {CHAT_IDLE_EXPIRY_DAYS} days of
                inactivity.
              </p>
              <p className="text-caption">
                Messages and photos are deleted {CHAT_RETENTION_DAYS} days after
                closing.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-1 rounded-md border bg-muted/40 p-4 text-small text-muted-foreground">
              <p className="flex items-center gap-2">
                <CircleSlash
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-4 shrink-0"
                />
                This chat has been closed.
              </p>
              <p className="text-caption">
                Messages and photos are deleted {CHAT_RETENTION_DAYS} days after
                closing.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="border-t bg-card px-2.5 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {(photoPreview || location) && (
            <div className="mb-2 flex flex-wrap items-center gap-2 px-1">
              {photoPreview && (
                <div className="flex items-center gap-2 rounded-md border bg-background p-1.5 pr-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoPreview}
                    alt="Photo to send"
                    className="size-9 rounded object-cover"
                  />
                  <span className="text-caption text-muted-foreground">
                    Photo ready
                  </span>
                  <button
                    type="button"
                    onClick={clearPhoto}
                    aria-label="Remove attached photo"
                    className="inline-flex size-8 items-center justify-center rounded text-destructive hover:bg-muted"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </div>
              )}
              {location && (
                <div className="flex items-center gap-1.5 rounded-md bg-accent px-2.5 py-1.5 text-caption text-accent-foreground">
                  <MapPin aria-hidden="true" className="size-3.5" />
                  <span>Location attached</span>
                  <button
                    type="button"
                    onClick={() => setLocation(null)}
                    aria-label="Remove attached location"
                    className="inline-flex size-7 items-center justify-center rounded hover:bg-background/40"
                  >
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={send} className="flex items-end gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handlePhotoSelect}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="min-h-11 min-w-11 shrink-0 rounded-full"
              aria-label="Add a photo"
              disabled={sending}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera aria-hidden="true" strokeWidth={1.75} />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="min-h-11 min-w-11 shrink-0 rounded-full"
              aria-label="Share my location"
              disabled={sending || locating}
              onClick={shareLocation}
            >
              {locating ? (
                <Loader2 aria-hidden="true" className="animate-spin" />
              ) : (
                <MapPin aria-hidden="true" strokeWidth={1.75} />
              )}
            </Button>
            <label htmlFor="chat-input" className="sr-only">
              Write a message
            </label>
            <textarea
              ref={textareaRef}
              id="chat-input"
              rows={1}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              maxLength={2000}
              placeholder="Write a message…"
              autoComplete="off"
              className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-input bg-background px-4 py-2.5 text-body leading-snug placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            />
            <Button
              type="submit"
              size="icon"
              className="min-h-11 min-w-11 shrink-0 rounded-full"
              aria-label="Send"
              disabled={!canSend}
            >
              {sending ? (
                <Loader2 aria-hidden="true" className="animate-spin" />
              ) : (
                <SendHorizontal aria-hidden="true" strokeWidth={1.75} />
              )}
            </Button>
          </form>
        </div>
      )}

      {/* Photo lightbox */}
      <Dialog
        open={Boolean(lightboxUrl)}
        onOpenChange={(open) => {
          if (!open) setLightboxUrl(null);
        }}
      >
        <DialogContent className="rounded-2xl sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle>Shared photo</DialogTitle>
            <DialogDescription>
              Location metadata was removed before upload.
            </DialogDescription>
          </DialogHeader>
          {lightboxUrl && (
            <div className="flex justify-center overflow-hidden rounded-lg border bg-muted/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxUrl}
                alt="Shared photo full view"
                className="max-h-[65dvh] w-auto object-contain"
              />
            </div>
          )}
          <DialogFooter>
            {lightboxUrl && (
              <Button asChild variant="secondary" className="min-h-11">
                <a href={lightboxUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink aria-hidden="true" className="size-4" />
                  Open original
                </a>
              </Button>
            )}
            <Button
              type="button"
              className="min-h-11"
              onClick={() => setLightboxUrl(null)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Mark as returned modal */}
      <ResponsiveFormModal
        open={returnOpen}
        onOpenChange={setReturnOpen}
        title="Mark as returned"
        description={`Confirm you got ${thread.itemName} back. This closes the chat and turns off Lost mode.`}
        dirty={Boolean(noteDraft.trim())}
        busy={isPending}
      >
        {isDesktop ? (
          <form onSubmit={handleMarkReturned} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="thank-you-note" className="text-label">
                Thank-you note for the finder (optional)
              </Label>
              <Textarea
                id="thank-you-note"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                maxLength={500}
                placeholder="Salamat kaayo for returning my item!"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setReturnOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving…" : "Mark as returned"}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <form
            onSubmit={handleMarkReturned}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex flex-col gap-2 px-4 pb-3">
              <Label htmlFor="thank-you-note-m" className="text-label">
                Thank-you note for the finder (optional)
              </Label>
              <Textarea
                id="thank-you-note-m"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                maxLength={500}
                placeholder="Salamat kaayo for returning my item!"
              />
            </div>
            <DrawerFooter className="border-t bg-popover pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Button type="submit" disabled={isPending} className="min-h-11">
                {isPending ? "Saving…" : "Mark as returned"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setReturnOpen(false)}
                className="min-h-11"
              >
                Cancel
              </Button>
            </DrawerFooter>
          </form>
        )}
      </ResponsiveFormModal>

      {/* Report spam & block confirmation */}
      <Dialog open={blockOpen} onOpenChange={setBlockOpen}>
        <DialogContent className="rounded-2xl sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Report spam &amp; block?</DialogTitle>
            <DialogDescription>
              This finder won&apos;t be able to send any more messages in this
              chat.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setBlockOpen(false)}
              className="min-h-11"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={handleBlock}
              className="min-h-11"
            >
              {isPending ? "Blocking…" : "Block chat"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
