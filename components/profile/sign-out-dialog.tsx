"use client";

import type * as React from "react";
import { Suspense, useState, useSyncExternalStore, useTransition } from "react";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { signOut } from "@/lib/auth/actions";
import { useTopLoading } from "@/lib/top-loader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

const DESKTOP_QUERY = "(min-width: 768px)";
const DESCRIPTION =
  "You'll need to sign in again to manage your tags and messages.";

function subscribeDesktop(onStoreChange: () => void) {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener("change", onStoreChange);
  return () => mql.removeEventListener("change", onStoreChange);
}

function getDesktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getServerSnapshot() {
  return true;
}

type SignOutDialogProps = {
  triggerVariant?: React.ComponentProps<typeof Button>["variant"];
  triggerClassName?: string;
  iconOnly?: boolean;
};

/**
 * Responsive confirmation dialog (Dialog on desktop, Drawer on mobile)
 * before signing out of Uli.
 */
export function SignOutDialog({
  triggerVariant = "secondary",
  triggerClassName,
  iconOnly = false,
}: SignOutDialogProps) {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getServerSnapshot,
  );
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  useTopLoading(pending);

  function handleOpenChange(nextOpen: boolean) {
    if (pending && !nextOpen) return;
    setOpen(nextOpen);
  }

  function handleConfirm() {
    startTransition(() => {
      void signOut();
    });
  }

  const trigger = iconOnly ? (
    <Button
      type="button"
      variant={triggerVariant}
      size="icon-sm"
      aria-label="Sign out"
      className={triggerClassName}
    >
      <LogOut aria-hidden="true" strokeWidth={1.75} />
    </Button>
  ) : (
    <Button type="button" variant={triggerVariant} className={triggerClassName}>
      <LogOut aria-hidden="true" strokeWidth={1.75} />
      Sign out
    </Button>
  );

  const cancelButton = (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      onClick={() => handleOpenChange(false)}
    >
      Cancel
    </Button>
  );

  const confirmButton = (
    <Button type="button" disabled={pending} onClick={handleConfirm}>
      {pending ? "Signing out…" : "Sign out"}
    </Button>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent className="rounded-2xl sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Sign out?</DialogTitle>
            <DialogDescription>{DESCRIPTION}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="rounded-b-2xl">
            {cancelButton}
            {confirmButton}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>Sign out?</DrawerTitle>
          <DrawerDescription>{DESCRIPTION}</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          {confirmButton}
          {cancelButton}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function MobileHeaderSignOutInner() {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard/settings")) {
    return null;
  }
  return (
    <SignOutDialog
      iconOnly
      triggerVariant="ghost"
      triggerClassName="text-muted-foreground"
    />
  );
}

/**
 * Icon-only sign-out trigger for the mobile dashboard header, hidden on Settings.
 */
export function MobileHeaderSignOut() {
  return (
    <Suspense fallback={null}>
      <MobileHeaderSignOutInner />
    </Suspense>
  );
}
