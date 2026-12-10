"use client";

import type * as React from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { deleteItem } from "@/lib/tags/actions";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { DrawerFooter } from "@/components/ui/drawer";
import {
  ResponsiveFormModal,
  useIsDesktop,
} from "@/components/ui/responsive-modal";

type DeleteItemDialogProps = {
  itemId: string;
  itemName: string;
  tagCount?: number;
  redirectAfterDelete?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
};

export function DeleteItemDialog({
  itemId,
  itemName,
  tagCount,
  redirectAfterDelete = false,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  trigger,
}: DeleteItemDialogProps) {
  const router = useRouter();
  const isDesktop = useIsDesktop();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const setOpen = controlledOnOpenChange ?? setUncontrolledOpen;

  function handleDelete() {
    startTransition(async () => {
      const res = await deleteItem(itemId);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success(res.message);
      setOpen(false);
      if (redirectAfterDelete) {
        router.push("/dashboard");
      } else {
        router.refresh();
      }
    });
  }

  const tagCopy =
    tagCount === 1
      ? "its linked tag"
      : tagCount && tagCount > 1
        ? `all ${tagCount} linked tags`
        : "its linked tags";

  const warningCopy = (
    <p className="text-small text-muted-foreground">
      This permanently deletes <strong className="font-medium text-foreground">{itemName}</strong>,
      its photo, {tagCopy}, and any chats on those tags. Old printed stickers
      will stop working.
    </p>
  );

  const cancelButton = (
    <Button
      type="button"
      variant="outline"
      disabled={isPending}
      onClick={() => setOpen(false)}
      className="min-h-11"
    >
      Keep item
    </Button>
  );

  const deleteButton = (
    <Button
      type="button"
      variant="destructive"
      disabled={isPending}
      onClick={handleDelete}
      className="min-h-11"
    >
      <Trash2 aria-hidden="true" strokeWidth={1.75} />
      {isPending ? "Deleting…" : "Delete item"}
    </Button>
  );

  const defaultTrigger = isControlled ? undefined : (
    <Button type="button" variant="destructive" className="min-h-11">
      <Trash2 aria-hidden="true" strokeWidth={1.75} />
      Delete item
    </Button>
  );

  return (
    <ResponsiveFormModal
      open={open}
      onOpenChange={setOpen}
      title={`Delete ${itemName}?`}
      description="This action cannot be undone."
      busy={isPending}
      trigger={trigger ?? defaultTrigger}
    >
      {isDesktop ? (
        <div className="flex flex-col gap-4">
          {warningCopy}
          <DialogFooter>
            {cancelButton}
            {deleteButton}
          </DialogFooter>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="px-4 pb-3">{warningCopy}</div>
          <DrawerFooter className="border-t bg-popover pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {deleteButton}
            {cancelButton}
          </DrawerFooter>
        </div>
      )}
    </ResponsiveFormModal>
  );
}
