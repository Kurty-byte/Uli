"use client";

import type * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { reassignTag } from "@/lib/tags/actions";
import type { OwnerItemOption } from "@/lib/tags/types";
import { useTopLoading } from "@/lib/top-loader";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { DrawerFooter } from "@/components/ui/drawer";
import {
  ResponsiveFormModal,
  useIsDesktop,
} from "@/components/ui/responsive-modal";

type ReassignTagDialogProps = {
  tagId: string;
  tagCode: string;
  currentItemId: string | null;
  ownerItems: OwnerItemOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ReassignTagDialog({
  tagId,
  tagCode,
  currentItemId,
  ownerItems,
  open,
  onOpenChange,
}: ReassignTagDialogProps) {
  const router = useRouter();
  const isDesktop = useIsDesktop();
  const candidates = ownerItems.filter((item) => item.id !== currentItemId);
  const [targetId, setTargetId] = useState<string>(candidates[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  useTopLoading(busy);

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setTargetId(candidates[0]?.id ?? "");
    }
    onOpenChange(nextOpen);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!targetId) return;

    setBusy(true);
    try {
      const res = await reassignTag(tagId, targetId);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success(res.message);
      onOpenChange(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const cancelButton = (
    <Button
      type="button"
      variant="outline"
      disabled={busy}
      onClick={() => onOpenChange(false)}
      className="min-h-11"
    >
      Cancel
    </Button>
  );

  const submitButton = (
    <Button
      type="submit"
      disabled={busy || candidates.length === 0 || !targetId}
      className="min-h-11"
    >
      {busy ? "Moving…" : "Move tag"}
    </Button>
  );

  const body =
    candidates.length === 0 ? (
      <p className="text-small text-muted-foreground">
        You only have one item right now. Create another tag or item first if
        you want to move this sticker.
      </p>
    ) : (
      <ul className="max-h-64 divide-y overflow-y-auto rounded-md border">
        {candidates.map((item) => (
          <li key={item.id}>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 hover:bg-muted/40">
              <input
                type="radio"
                name="targetItemId"
                value={item.id}
                checked={targetId === item.id}
                onChange={() => setTargetId(item.id)}
                className="size-4 accent-primary"
              />
              <span className="text-small font-medium">{item.name}</span>
            </label>
          </li>
        ))}
      </ul>
    );

  return (
    <ResponsiveFormModal
      open={open}
      onOpenChange={handleOpenChange}
      title={`Reassign tag ${tagCode}`}
      description="Past conversations stay linked to the old item."
      busy={busy}
    >
      {isDesktop ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {body}
          <DialogFooter>
            {cancelButton}
            {submitButton}
          </DialogFooter>
        </form>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-3">{body}</div>
          <DrawerFooter className="border-t bg-popover pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {submitButton}
            {cancelButton}
          </DrawerFooter>
        </form>
      )}
    </ResponsiveFormModal>
  );
}
