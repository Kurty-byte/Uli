"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type DiscardConfirmDialogProps = {
  open: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
};

/**
 * Confirmation modal shown when a user tries to dismiss a dirty form drawer/dialog
 * by tapping outside, pressing Escape, or swiping down.
 */
export function DiscardConfirmDialog({
  open,
  onKeepEditing,
  onDiscard,
}: DiscardConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onKeepEditing();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="rounded-2xl sm:max-w-[380px]"
      >
        <DialogHeader>
          <DialogTitle>Discard changes?</DialogTitle>
          <DialogDescription>
            You have unsaved changes. If you leave now, they&apos;ll be lost.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="rounded-b-2xl">
          <Button type="button" variant="outline" onClick={onKeepEditing}>
            Keep editing
          </Button>
          <Button type="button" variant="destructive" onClick={onDiscard}>
            Discard
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
