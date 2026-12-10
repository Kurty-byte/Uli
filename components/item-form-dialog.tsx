"use client";

import type * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Download, FileText, Pencil, Plus } from "lucide-react";
import { uploadItemPhoto } from "@/lib/items/upload";
import { createTagWithItem, updateItem } from "@/lib/tags/actions";
import {
  DEFAULT_STICKER_SIZE,
  getStickerSizeSpec,
  type StickerSizeId,
} from "@/lib/tags/sticker-sizes";
import { useTopLoading } from "@/lib/top-loader";
import { ItemFields, type ItemFormInitial } from "@/components/item-form";
import { ScannableStickerPreview } from "@/components/tags/qr-sticker-preview";
import { StickerSizePicker } from "@/components/tags/sticker-size-picker";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { DrawerFooter } from "@/components/ui/drawer";
import {
  ResponsiveFormModal,
  useIsDesktop,
} from "@/components/ui/responsive-modal";

type CreatedTag = {
  tagId: string;
  itemId: string;
  code: string;
  name: string;
};

type ModalProps = {
  mode: "add" | "edit";
  userId: string;
  item?: ItemFormInitial & { id: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: React.ReactNode;
};

function ItemFormModal({
  mode,
  userId,
  item,
  open,
  onOpenChange,
  trigger,
}: ModalProps) {
  const router = useRouter();
  const isDesktop = useIsDesktop();
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  useTopLoading(saving);
  const [dirty, setDirty] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [created, setCreated] = useState<CreatedTag | null>(null);
  const [stickerSize, setStickerSize] =
    useState<StickerSizeId>(DEFAULT_STICKER_SIZE);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setDirty(false);
      setPhotoFile(null);
      setRemovePhoto(false);
      setCreated(null);
      setStickerSize(DEFAULT_STICKER_SIZE);
      setAttempt((n) => n + 1);
    }
    onOpenChange(nextOpen);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") ?? "");
    const ownerMessage = String(formData.get("ownerMessage") ?? "");
    const rewardNote = String(formData.get("rewardNote") ?? "");

    setSaving(true);
    try {
      let photoPath: string | null | undefined;
      if (photoFile) {
        photoPath = await uploadItemPhoto(userId, photoFile);
      }

      if (mode === "add") {
        const res = await createTagWithItem({
          name,
          ownerMessage,
          rewardNote,
          photoPath: photoPath ?? null,
        });
        if (!res.ok) {
          toast.error(res.message);
          return;
        }
        setDirty(false);
        setPhotoFile(null);
        setCreated({
          tagId: res.tagId,
          itemId: res.itemId,
          code: res.code,
          name: name.trim(),
        });
        router.refresh();
      } else if (item) {
        const res = await updateItem(item.id, {
          name,
          ownerMessage,
          rewardNote,
          photoPath,
          removePhoto,
        });
        if (!res.ok) {
          toast.error(res.message);
          return;
        }
        toast.success(res.message);
        handleOpenChange(false);
        router.refresh();
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong. Try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  const title = created
    ? "Tag ready!"
    : mode === "add"
      ? "New tag"
      : "Edit item";

  const description = created
    ? `Stick this QR code on ${created.name}. Anyone who scans it can message you privately.`
    : mode === "add"
      ? "Describe your item so honest finders know what they found."
      : "Update what finders see when they scan this item's tag.";

  const cancelButton = (
    <Button
      type="button"
      variant="outline"
      disabled={saving}
      onClick={() => handleOpenChange(false)}
    >
      Cancel
    </Button>
  );

  const submitLabel =
    mode === "add"
      ? saving
        ? "Creating…"
        : "Create tag"
      : saving
        ? "Saving…"
        : "Save changes";

  const submitButton = (
    <Button type="submit" disabled={saving}>
      {submitLabel}
    </Button>
  );

  const body = created ? (
    <div className="flex flex-col items-center gap-4 px-4 pb-4 md:px-0 md:pb-0">
      <ScannableStickerPreview code={created.code} size={stickerSize} />
      <StickerSizePicker value={stickerSize} onChange={setStickerSize} />
      <div className="flex w-full flex-col gap-2 sm:flex-row">
        <Button asChild variant="secondary" className="min-h-11 flex-1">
          <a href={`/api/tags/${created.tagId}/sticker?format=png`} download>
            <Download aria-hidden="true" strokeWidth={1.75} />
            Download PNG
          </a>
        </Button>
        <Button asChild variant="secondary" className="min-h-11 flex-1">
          <a
            href={`/api/tags/${created.tagId}/sticker?format=pdf&size=${stickerSize}`}
            download
          >
            <FileText aria-hidden="true" strokeWidth={1.75} />
            Download PDF ({getStickerSizeSpec(stickerSize).shortLabel})
          </a>
        </Button>
      </div>
      <Button
        type="button"
        className="min-h-11 w-full"
        onClick={() => handleOpenChange(false)}
      >
        <Check aria-hidden="true" strokeWidth={1.75} />
        Done
      </Button>
    </div>
  ) : isDesktop ? (
    <form key={attempt} onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex max-h-[65dvh] flex-col gap-5 overflow-y-auto pr-1">
        <ItemFields
          item={item}
          onDirtyChange={setDirty}
          onPhotoFileChange={setPhotoFile}
          onRemovePhotoChange={setRemovePhoto}
        />
      </div>
      <DialogFooter className="rounded-b-2xl">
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
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-4 pb-3">
        <ItemFields
          item={item}
          onDirtyChange={setDirty}
          onPhotoFileChange={setPhotoFile}
          onRemovePhotoChange={setRemovePhoto}
        />
      </div>
      <DrawerFooter className="border-t bg-popover pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {submitButton}
        {cancelButton}
      </DrawerFooter>
    </form>
  );

  return (
    <ResponsiveFormModal
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      description={description}
      dirty={dirty && !created}
      busy={saving}
      trigger={trigger}
    >
      {body}
    </ResponsiveFormModal>
  );
}

type NewTagDialogProps = {
  userId: string;
  disabled?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  triggerLabel?: string;
};

/**
 * Responsive Drawer/Dialog for creating a new 1-to-1 item + active QR tag.
 */
export function NewTagDialog({
  userId,
  disabled = false,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  triggerLabel = "New tag",
}: NewTagDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const onOpenChange = controlledOnOpenChange ?? setUncontrolledOpen;

  return (
    <ItemFormModal
      mode="add"
      userId={userId}
      open={open}
      onOpenChange={onOpenChange}
      trigger={
        isControlled ? undefined : (
          <Button type="button" disabled={disabled} className="min-h-11">
            <Plus aria-hidden="true" strokeWidth={1.75} />
            {triggerLabel}
          </Button>
        )
      }
    />
  );
}

type EditItemDialogProps = {
  userId: string;
  item: ItemFormInitial & { id: string };
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/**
 * Responsive Drawer/Dialog for editing an item's details and photo.
 */
export function EditItemDialog({
  userId,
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
      userId={userId}
      item={item}
      open={open}
      onOpenChange={onOpenChange}
      trigger={
        isControlled ? undefined : (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="min-h-11"
          >
            <Pencil aria-hidden="true" strokeWidth={1.75} />
            Edit item
          </Button>
        )
      }
    />
  );
}
