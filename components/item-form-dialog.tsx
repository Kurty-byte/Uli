"use client";

// shortcut: Add/Edit submit only shows a toast; wire to POST/PATCH /api/items later.
import type * as React from "react";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Pencil, Plus } from "lucide-react";
import type { Item } from "@/lib/demo-data";
import { useTopLoading } from "@/lib/top-loader";
import { ItemFields } from "@/components/item-form";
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
import { DiscardConfirmDialog } from "@/components/ui/discard-confirm-dialog";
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

type ModalProps = {
  mode: "add" | "edit";
  item?: Item;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: React.ReactNode;
};

type FormBodyProps = {
  mode: "add" | "edit";
  item?: Item;
  isDesktop: boolean;
  saving: boolean;
  onSavingChange: (saving: boolean) => void;
  onDirtyChange: (dirty: boolean) => void;
  onClose: () => void;
};

function ItemFormBody({
  mode,
  item,
  isDesktop,
  saving,
  onSavingChange,
  onDirtyChange,
  onClose,
}: FormBodyProps) {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSavingChange(true);
    setTimeout(() => {
      onSavingChange(false);
      toast.success(mode === "add" ? "Item added (demo)." : "Changes saved.");
      onClose();
    }, 600);
  }

  const cancelButton = (
    <Button type="button" variant="outline" disabled={saving} onClick={onClose}>
      Cancel
    </Button>
  );

  const submitLabel =
    mode === "add"
      ? saving
        ? "Adding…"
        : "Add item"
      : saving
        ? "Saving…"
        : "Save changes";

  const submitButton = (
    <Button type="submit" disabled={saving}>
      {submitLabel}
    </Button>
  );

  if (isDesktop) {
    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex max-h-[65dvh] flex-col gap-5 overflow-y-auto pr-1">
          <ItemFields item={item} onDirtyChange={onDirtyChange} />
        </div>
        <DialogFooter className="rounded-b-2xl">
          {cancelButton}
          {submitButton}
        </DialogFooter>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 pb-2">
        <ItemFields item={item} onDirtyChange={onDirtyChange} />
      </div>
      <DrawerFooter>
        {submitButton}
        {cancelButton}
      </DrawerFooter>
    </form>
  );
}

function ItemFormModal({
  mode,
  item,
  open,
  onOpenChange,
  trigger,
}: ModalProps) {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getServerSnapshot,
  );
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  useTopLoading(saving);
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const title = mode === "add" ? "Add item" : "Edit item";
  const description =
    mode === "add"
      ? "Describe your item so honest finders know what they found."
      : "Update what finders see when they scan this item's tag.";

  function forceClose() {
    setConfirmDiscard(false);
    setDirty(false);
    onOpenChange(false);
    setAttempt((n) => n + 1);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      if (saving) return;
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
    if (dirty || saving) {
      e.preventDefault();
      if (dirty && !saving) setConfirmDiscard(true);
    }
  }

  const body = (
    <ItemFormBody
      key={attempt}
      mode={mode}
      item={item}
      isDesktop={isDesktop}
      saving={saving}
      onSavingChange={setSaving}
      onDirtyChange={setDirty}
      onClose={forceClose}
    />
  );

  return (
    <>
      {isDesktop ? (
        <Dialog open={open} onOpenChange={handleOpenChange}>
          {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
          <DialogContent
            className="rounded-2xl sm:max-w-[480px]"
            onInteractOutside={guardDismiss}
            onEscapeKeyDown={guardDismiss}
          >
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
            {body}
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer open={open} onOpenChange={handleOpenChange}>
          {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
          <DrawerContent
            className="max-h-[90dvh]"
            onInteractOutside={guardDismiss}
            onEscapeKeyDown={guardDismiss}
          >
            <DrawerHeader className="text-left">
              <DrawerTitle>{title}</DrawerTitle>
              <DrawerDescription>{description}</DrawerDescription>
            </DrawerHeader>
            {body}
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

/**
 * Responsive Drawer/Dialog for adding a new item from the dashboard header.
 */
export function AddItemDialog() {
  const [open, setOpen] = useState(false);

  return (
    <ItemFormModal
      mode="add"
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button type="button" variant="secondary">
          <Plus aria-hidden="true" strokeWidth={1.75} />
          Add item
        </Button>
      }
    />
  );
}

type EditItemDialogProps = {
  item: Item;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/**
 * Responsive Drawer/Dialog for editing an item's details.
 * Works controlled (from TagMenu) or with its own trigger button.
 */
export function EditItemDialog({
  item,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: EditItemDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const onOpenChange = controlledOnOpenChange ?? setUncontrolledOpen;

  return (
    <ItemFormModal
      mode="edit"
      item={item}
      open={open}
      onOpenChange={onOpenChange}
      trigger={
        isControlled ? undefined : (
          <Button type="button" variant="secondary" size="sm" className="min-h-11">
            <Pencil aria-hidden="true" strokeWidth={1.75} />
            Edit item
          </Button>
        )
      }
    />
  );
}
