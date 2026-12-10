"use client";

import type * as React from "react";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleCheck, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { uploadItemPhoto } from "@/lib/items/upload";
import { MAX_ACTIVE_TAGS } from "@/lib/limits";
import { claimTag } from "@/lib/tags/actions";
import type { OwnerItemOption } from "@/lib/tags/types";
import { useTopLoading } from "@/lib/top-loader";
import { ItemFields } from "@/components/item-form";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { DrawerFooter } from "@/components/ui/drawer";
import {
  ResponsiveFormModal,
  useIsDesktop,
} from "@/components/ui/responsive-modal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ClaimedSummary = {
  code: string;
  itemId: string;
  itemName: string;
  nextActiveCount: number;
};

type ClaimTagDialogProps = {
  userId: string;
  tagCode: string;
  ownerItems: OwnerItemOption[];
  activeCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showSuccessStep?: boolean;
  onScanAnother?: () => void;
};

export function ClaimTagDialog({
  userId,
  tagCode,
  ownerItems,
  activeCount,
  open,
  onOpenChange,
  showSuccessStep = false,
  onScanAnother,
}: ClaimTagDialogProps) {
  const router = useRouter();
  const isDesktop = useIsDesktop();
  const [attempt, setAttempt] = useState(0);
  const [mode, setMode] = useState<"new" | "existing">("new");
  const [selectedItemId, setSelectedItemId] = useState<string>(
    ownerItems[0]?.id ?? "",
  );
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [claimedSummary, setClaimedSummary] = useState<ClaimedSummary | null>(
    null,
  );
  useTopLoading(busy);

  const atLimit = activeCount >= MAX_ACTIVE_TAGS;

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setDirty(false);
      setPhotoFile(null);
      setMode("new");
      setSelectedItemId(ownerItems[0]?.id ?? "");
      setClaimedSummary(null);
      setAttempt((n) => n + 1);
    }
    onOpenChange(nextOpen);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (atLimit) {
      toast.error(
        `All ${MAX_ACTIVE_TAGS} active tag slots are in use. Disable an unused tag first.`,
      );
      return;
    }

    setBusy(true);
    try {
      let res;
      let claimedItemName: string;
      if (mode === "existing") {
        if (!selectedItemId) {
          toast.error("Select an item to link this tag to.");
          return;
        }
        claimedItemName =
          ownerItems.find((item) => item.id === selectedItemId)?.name ??
          "your item";
        res = await claimTag(tagCode, {
          mode: "existing",
          itemId: selectedItemId,
        });
      } else {
        const formData = new FormData(e.currentTarget);
        const name = String(formData.get("name") ?? "");
        const ownerMessage = String(formData.get("ownerMessage") ?? "");
        const rewardNote = String(formData.get("rewardNote") ?? "");
        const photoPath = photoFile
          ? await uploadItemPhoto(userId, photoFile)
          : null;
        claimedItemName = name.trim();

        res = await claimTag(tagCode, {
          mode: "new",
          name,
          ownerMessage,
          rewardNote,
          photoPath,
        });
      }

      if (!res.ok) {
        toast.error(res.message);
        return;
      }

      router.refresh();
      if (showSuccessStep) {
        setDirty(false);
        setPhotoFile(null);
        setClaimedSummary({
          code: tagCode,
          itemId: res.itemId,
          itemName: claimedItemName,
          nextActiveCount: activeCount + 1,
        });
      } else {
        toast.success(res.message);
        handleOpenChange(false);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Couldn't claim this tag.",
      );
    } finally {
      setBusy(false);
    }
  }

  const cancelButton = (
    <Button
      type="button"
      variant="outline"
      disabled={busy}
      onClick={() => handleOpenChange(false)}
      className="min-h-11"
    >
      Cancel
    </Button>
  );

  const submitButton = (
    <Button type="submit" disabled={busy || atLimit} className="min-h-11">
      {busy ? "Claiming…" : "Claim tag"}
    </Button>
  );

  const fields = (
    <div className="flex flex-col gap-5">
      {atLimit && (
        <p className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-small text-destructive">
          All {MAX_ACTIVE_TAGS} active tag slots are in use. Disable an unused
          tag before claiming this one.
        </p>
      )}

      {ownerItems.length > 0 ? (
        <Tabs
          value={mode}
          onValueChange={(v) => setMode(v as "new" | "existing")}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="new">New item</TabsTrigger>
            <TabsTrigger value="existing">Existing item</TabsTrigger>
          </TabsList>

          <TabsContent value="new" className="mt-2 flex flex-col gap-5">
            <ItemFields
              nameRequired={mode === "new"}
              onDirtyChange={(d) => setDirty(mode === "new" && d)}
              onPhotoFileChange={setPhotoFile}
            />
          </TabsContent>

          <TabsContent value="existing" className="mt-2 flex flex-col gap-3">
            <p className="text-small text-muted-foreground">
              Link spare tag <span className="font-mono">{tagCode}</span> as an
              extra sticker on one of your existing items.
            </p>
            <ul className="max-h-56 divide-y overflow-y-auto rounded-md border">
              {ownerItems.map((item) => (
                <li key={item.id}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 hover:bg-muted/40">
                    <input
                      type="radio"
                      name="existingItemId"
                      value={item.id}
                      checked={selectedItemId === item.id}
                      onChange={() => setSelectedItemId(item.id)}
                      className="size-4 accent-primary"
                    />
                    <span className="text-small font-medium">{item.name}</span>
                  </label>
                </li>
              ))}
            </ul>
          </TabsContent>
        </Tabs>
      ) : (
        <ItemFields
          onDirtyChange={setDirty}
          onPhotoFileChange={setPhotoFile}
        />
      )}
    </div>
  );

  if (claimedSummary) {
    const canScanAnother =
      Boolean(onScanAnother) &&
      claimedSummary.nextActiveCount < MAX_ACTIVE_TAGS;

    const successBody = (
      <div className="flex flex-col gap-3">
        <div
          role="status"
          className="flex items-start gap-3.5 rounded-xl border border-success-foreground/20 bg-success/45 p-4"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground">
            <CircleCheck
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-5"
            />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="font-display text-h3 font-semibold text-success-foreground">
              {claimedSummary.itemName}
            </p>
            <p className="text-small text-success-foreground/90">
              Tag <span className="font-mono font-medium">{claimedSummary.code}</span>{" "}
              is now active.
            </p>
            <p className="text-caption text-success-foreground/80">
              {claimedSummary.nextActiveCount >= MAX_ACTIVE_TAGS
                ? `All ${MAX_ACTIVE_TAGS} active tag slots are now in use.`
                : `${claimedSummary.nextActiveCount} of ${MAX_ACTIVE_TAGS} active tag slots used.`}
            </p>
          </div>
        </div>
        <Button
          asChild
          variant="ghost"
          className="min-h-11 w-fit justify-start px-2 text-primary"
        >
          <Link
            href={`/dashboard/items/${claimedSummary.itemId}`}
            onClick={() => handleOpenChange(false)}
          >
            View item details
          </Link>
        </Button>
      </div>
    );

    const doneButton = (
      <Button
        type="button"
        variant={canScanAnother ? "outline" : "default"}
        onClick={() => handleOpenChange(false)}
        className="min-h-11"
      >
        Done
      </Button>
    );

    const scanAnotherButton = canScanAnother ? (
      <Button
        type="button"
        onClick={() => {
          handleOpenChange(false);
          onScanAnother?.();
        }}
        className="min-h-11"
      >
        <ScanLine aria-hidden="true" strokeWidth={1.75} />
        Scan another
      </Button>
    ) : null;

    return (
      <ResponsiveFormModal
        open={open}
        onOpenChange={handleOpenChange}
        title="Tag claimed"
        description="This sticker is active and ready for finders."
        dirty={false}
        busy={false}
      >
        {isDesktop ? (
          <div className="flex flex-col gap-4">
            {successBody}
            <DialogFooter>
              {doneButton}
              {scanAnotherButton}
            </DialogFooter>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-3">
              {successBody}
            </div>
            <DrawerFooter className="border-t bg-popover pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {scanAnotherButton}
              {doneButton}
            </DrawerFooter>
          </div>
        )}
      </ResponsiveFormModal>
    );
  }

  return (
    <ResponsiveFormModal
      open={open}
      onOpenChange={handleOpenChange}
      title={`Claim tag ${tagCode}`}
      description="Attach this spare sticker to an item so finders can message you."
      dirty={dirty}
      busy={busy}
    >
      {isDesktop ? (
        <form
          key={attempt}
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <div className="max-h-[65dvh] overflow-y-auto pr-1">{fields}</div>
          <DialogFooter>
            {cancelButton}
            {submitButton}
          </DialogFooter>
        </form>
      ) : (
        <form
          key={attempt}
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-3">{fields}</div>
          <DrawerFooter className="border-t bg-popover pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {submitButton}
            {cancelButton}
          </DrawerFooter>
        </form>
      )}
    </ResponsiveFormModal>
  );
}
