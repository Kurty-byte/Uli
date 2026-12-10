"use client";

import type * as React from "react";
import { useState, useSyncExternalStore } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DiscardConfirmDialog } from "@/components/ui/discard-confirm-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

const DESKTOP_QUERY = "(min-width: 768px)";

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

export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getServerSnapshot,
  );
}

type ResponsiveFormModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  dirty?: boolean;
  busy?: boolean;
  trigger?: React.ReactNode;
  children: React.ReactNode;
  maxWidthClassName?: string;
};

/**
 * Shared Drawer (< 768px) / Dialog (>= 768px) wrapper with DiscardConfirmDialog
 * on dirty dismissal (DESIGN.md §6.7).
 */
export function ResponsiveFormModal({
  open,
  onOpenChange,
  title,
  description,
  dirty = false,
  busy = false,
  trigger,
  children,
  maxWidthClassName = "sm:max-w-[480px]",
}: ResponsiveFormModalProps) {
  const isDesktop = useIsDesktop();
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  function forceClose() {
    setConfirmDiscard(false);
    onOpenChange(false);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      if (busy) return;
      if (dirty) {
        setConfirmDiscard(true);
        return;
      }
      forceClose();
      return;
    }
    onOpenChange(true);
  }

  function guardDismiss(e: { preventDefault: () => void }) {
    if (dirty || busy) {
      e.preventDefault();
      if (dirty && !busy) setConfirmDiscard(true);
    }
  }

  return (
    <>
      {isDesktop ? (
        <Dialog open={open} onOpenChange={handleOpenChange}>
          {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
          <DialogContent
            className={`rounded-2xl ${maxWidthClassName}`}
            onInteractOutside={guardDismiss}
            onEscapeKeyDown={guardDismiss}
          >
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              {description && <DialogDescription>{description}</DialogDescription>}
            </DialogHeader>
            {children}
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer open={open} onOpenChange={handleOpenChange}>
          {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
          <DrawerContent
            className="data-[vaul-drawer-direction=bottom]:max-h-[90dvh]"
            onInteractOutside={guardDismiss}
            onEscapeKeyDown={guardDismiss}
          >
            <DrawerHeader className="px-4 pt-3 pb-2 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left">
              <DrawerTitle>{title}</DrawerTitle>
              {description && <DrawerDescription>{description}</DrawerDescription>}
            </DrawerHeader>
            {children}
          </DrawerContent>
        </Drawer>
      )}

      <DiscardConfirmDialog
        open={confirmDiscard}
        onKeepEditing={() => setConfirmDiscard(false)}
        onDiscard={forceClose}
      />
    </>
  );
}
