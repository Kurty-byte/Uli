"use client";

import type * as React from "react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Camera,
  CircleCheck,
  Loader2,
  MapPin,
  MessageCircle,
  Trash2,
  X,
} from "lucide-react";
import { checkItemPhotoFile, toItemPhotoWebp } from "@/lib/items/photo";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { DrawerFooter } from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import {
  ResponsiveFormModal,
  useIsDesktop,
} from "@/components/ui/responsive-modal";
import { Textarea } from "@/components/ui/textarea";

const MAX = 500;
type Location = { lat: number; lng: number; accuracy: number | null };

type FinderActionsProps = {
  tagCode: string;
  existingChatHref: string | null;
  isOwnerPreview: boolean;
  turnstileSiteKey: string;
};

export function FinderActions({
  tagCode,
  existingChatHref,
  isOwnerPreview,
  turnstileSiteKey,
}: FinderActionsProps) {
  const isDesktop = useIsDesktop();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [location, setLocation] = useState<Location | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [sending, setSending] = useState(false);
  const [createdChatId, setCreatedChatId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  // Location is read only after this explicit tap (PRD FR-06).
  function shareLocation() {
    if (!navigator.geolocation) {
      return toast.error("Your phone can't share location from this browser.");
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
        setOpen(true);
      },
      () => {
        setLocating(false);
        toast.error(
          "We couldn't get your location. You can still send a message.",
        );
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

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!body.trim() && !location && !photoFile) return;

    if (turnstileSiteKey && !turnstileToken) {
      toast.error("Please complete the verification check first.");
      return;
    }

    setSending(true);
    try {
      const form = new FormData();
      if (body.trim()) form.set("body", body.trim());
      if (location) {
        form.set("lat", String(location.lat));
        form.set("lng", String(location.lng));
        if (location.accuracy !== null) {
          form.set("locationAccuracyM", String(location.accuracy));
        }
      }
      if (turnstileToken) {
        form.set("turnstileToken", turnstileToken);
      }
      if (photoFile) {
        const webp = await toItemPhotoWebp(photoFile);
        form.set("photo", new File([webp], "photo.webp", { type: "image/webp" }));
      }

      const res = await fetch(`/api/t/${tagCode}/conversations`, {
        method: "POST",
        body: form,
      });

      const data = (await res.json().catch(() => null)) as {
        conversationId?: string;
        error?: string;
      } | null;

      if (!res.ok || !data?.conversationId) {
        toast.error(data?.error ?? "Couldn't send your message. Try again.");
        return;
      }

      setOpen(false);
      setCreatedChatId(data.conversationId);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Couldn't send your message. Try again.",
      );
    } finally {
      setSending(false);
    }
  }

  if (createdChatId) {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background bg-dot-grid p-6"
        role="status"
      >
        <div className="animate-rise-in flex w-full max-w-sm flex-col items-center gap-4 rounded-xl border bg-card p-8 text-center shadow-md dark:shadow-none">
          <span className="flex size-16 items-center justify-center rounded-full bg-success text-success-foreground">
            <CircleCheck
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-8"
            />
          </span>
          <h2 className="text-h2">Thanks for helping!</h2>
          <p className="max-w-xs text-body-lg text-muted-foreground">
            The owner has been notified.
          </p>
          <Button asChild size="lg" className="mt-2 w-full">
            <Link href={`/c/${createdChatId}`}>Continue the chat</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (isOwnerPreview) {
    return (
      <div className="flex flex-col gap-3">
        <Button size="lg" className="w-full" disabled>
          <MessageCircle aria-hidden="true" strokeWidth={1.75} />
          Message the owner
        </Button>
        <p className="text-center text-small text-muted-foreground">
          Open this link in an incognito window or another phone to test as a
          finder.
        </p>
      </div>
    );
  }

  if (existingChatHref) {
    return (
      <div className="flex flex-col gap-3">
        <Button asChild size="lg" className="w-full">
          <Link href={existingChatHref}>
            <MessageCircle aria-hidden="true" strokeWidth={1.75} />
            Continue your chat
          </Link>
        </Button>
      </div>
    );
  }

  const dirty = Boolean(body.trim() || location || photoFile);
  const canSend =
    !sending &&
    Boolean(body.trim() || location || photoFile) &&
    (!turnstileSiteKey || Boolean(turnstileToken));

  const fields = (
    <div className="flex flex-col gap-3">
      <Label htmlFor="finder-message" className="sr-only">
        Your message
      </Label>
      <Textarea
        id="finder-message"
        value={body}
        onChange={(e) => setBody(e.target.value.slice(0, MAX))}
        maxLength={MAX}
        placeholder="I found your bag at the library entrance."
        aria-describedby="finder-count"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handlePhotoSelect}
      />
      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          className="min-h-11 gap-2 px-3"
          onClick={() => fileInputRef.current?.click()}
        >
          <Camera aria-hidden="true" strokeWidth={1.75} />
          <span>{photoPreview ? "Change photo" : "Add a photo"}</span>
        </Button>
        <span
          id="finder-count"
          className="text-small text-muted-foreground tabular-nums"
        >
          {body.length}/{MAX}
        </span>
      </div>

      {photoPreview && (
        <div className="flex items-center justify-between gap-3 rounded-md border bg-muted/30 p-2">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoPreview}
              alt="Attached photo preview"
              className="size-12 rounded-md border object-cover"
            />
            <span className="text-small text-muted-foreground">
              Location data stripped
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="min-h-11 min-w-11 text-destructive hover:text-destructive"
            aria-label="Remove photo"
            onClick={clearPhoto}
          >
            <Trash2 aria-hidden="true" strokeWidth={1.75} className="size-4" />
          </Button>
        </div>
      )}

      {location && (
        <div className="flex items-center justify-between gap-2 rounded-md bg-accent p-3 text-small text-accent-foreground">
          <span className="flex items-center gap-2">
            <MapPin aria-hidden="true" strokeWidth={1.75} className="size-4" />
            Your location will be shared
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="min-h-11 min-w-11"
            aria-label="Remove location"
            onClick={() => setLocation(null)}
          >
            <X aria-hidden="true" strokeWidth={1.75} />
          </Button>
        </div>
      )}

      {turnstileSiteKey && (
        <TurnstileWidget
          siteKey={turnstileSiteKey}
          onToken={setTurnstileToken}
        />
      )}
    </div>
  );

  const sendButton = (
    <Button type="submit" size="lg" disabled={!canSend} className="min-h-11">
      {sending && <Loader2 aria-hidden="true" className="animate-spin" />}
      {sending ? "Sending…" : "Send"}
    </Button>
  );

  return (
    <>
      <div className="flex flex-col gap-3">
        <Button size="lg" className="w-full" onClick={() => setOpen(true)}>
          <MessageCircle aria-hidden="true" strokeWidth={1.75} />
          Message the owner
        </Button>
        <Button
          variant="secondary"
          className="min-h-11 w-full"
          onClick={shareLocation}
          disabled={locating}
        >
          {locating ? (
            <Loader2 aria-hidden="true" className="animate-spin" />
          ) : (
            <MapPin aria-hidden="true" strokeWidth={1.75} />
          )}
          {locating ? "Getting location…" : "Share my location"}
        </Button>
      </div>

      <ResponsiveFormModal
        open={open}
        onOpenChange={setOpen}
        title="Message the owner"
        description="Your contact details stay private. Say where you found it."
        dirty={dirty}
        busy={sending}
      >
        {isDesktop ? (
          <form onSubmit={send} className="flex flex-col gap-4">
            <div className="max-h-[65dvh] overflow-y-auto pr-1">{fields}</div>
            <DialogFooter>{sendButton}</DialogFooter>
          </form>
        ) : (
          <form onSubmit={send} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-3">
              {fields}
            </div>
            <DrawerFooter className="border-t bg-popover pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {sendButton}
            </DrawerFooter>
          </form>
        )}
      </ResponsiveFormModal>
    </>
  );
}
