"use client";

// shortcut: Send fakes a network delay; wire to POST /api/tags/:code/conversations with Turnstile later.
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Camera, CircleCheck, Loader2, MapPin, MessageCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

const MAX = 500;
type Location = { lat: number; lng: number };

export function FinderActions({ chatHref }: { chatHref: string }) {
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [location, setLocation] = useState<Location | null>(null);
  const [locating, setLocating] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  // Location is read only after this explicit tap (PRD FR-06).
  function shareLocation() {
    if (!navigator.geolocation) return toast.error("Your phone can't share location from this browser.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        setLocation({ lat: coords.latitude, lng: coords.longitude });
        setOpen(true);
      },
      () => {
        setLocating(false);
        toast.error("We couldn't get your location. You can still send a message.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function send(e: React.SyntheticEvent) {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setOpen(false);
      setSent(true);
    }, 800);
  }

  if (sent) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background p-6 text-center" role="status">
        <CircleCheck aria-hidden="true" strokeWidth={1.75} className="size-12 text-success-foreground" />
        <h2 className="text-h2">Thanks for helping!</h2>
        <p className="max-w-xs text-body-lg text-muted-foreground">The owner has been notified.</p>
        <Button asChild size="lg" className="mt-4 w-full max-w-xs">
          <Link href={chatHref}>Continue the chat</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        <Button size="lg" className="w-full" onClick={() => setOpen(true)}>
          <MessageCircle aria-hidden="true" strokeWidth={1.75} />
          Message the owner
        </Button>
        <Button variant="secondary" className="w-full" onClick={shareLocation} disabled={locating}>
          {locating ? <Loader2 aria-hidden="true" className="animate-spin" /> : <MapPin aria-hidden="true" strokeWidth={1.75} />}
          {locating ? "Getting location…" : "Share my location"}
        </Button>
      </div>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <form onSubmit={send} className="mx-auto flex w-full max-w-[480px] flex-col">
            <DrawerHeader className="text-left">
              <DrawerTitle className="text-h3">Message the owner</DrawerTitle>
              <DrawerDescription className="text-small">
                Your contact details stay private. Say where you found it.
              </DrawerDescription>
            </DrawerHeader>
            <div className="flex flex-col gap-3 px-4">
              <Label htmlFor="finder-message" className="sr-only">Your message</Label>
              <Textarea
                id="finder-message"
                value={body}
                onChange={(e) => setBody(e.target.value.slice(0, MAX))}
                maxLength={MAX}
                placeholder="I found your bag at the library entrance."
                aria-describedby="finder-count"
              />
              <div className="flex items-center justify-between gap-2">
                <Button type="button" variant="ghost" size="icon-sm" aria-label="Add a photo" onClick={() => toast.info("Photo upload is coming soon.")}>
                  <Camera aria-hidden="true" strokeWidth={1.75} />
                </Button>
                <span id="finder-count" className="text-small text-muted-foreground tabular-nums">
                  {body.length}/{MAX}
                </span>
              </div>
              {location && (
                <div className="flex items-center justify-between gap-2 rounded-md bg-accent p-3 text-small text-accent-foreground">
                  <span className="flex items-center gap-2">
                    <MapPin aria-hidden="true" strokeWidth={1.75} className="size-4" />
                    Your location will be shared
                  </span>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove location" onClick={() => setLocation(null)}>
                    <X aria-hidden="true" strokeWidth={1.75} />
                  </Button>
                </div>
              )}
            </div>
            <DrawerFooter className="pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Button type="submit" size="lg" disabled={sending || (!body.trim() && !location)}>
                {sending && <Loader2 aria-hidden="true" className="animate-spin" />}
                {sending ? "Sending…" : "Send"}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
    </>
  );
}
