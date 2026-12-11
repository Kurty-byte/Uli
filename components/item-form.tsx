"use client";

import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Camera, Expand, Gift, ImageUp, Trash2 } from "lucide-react";
import { checkItemPhotoFile } from "@/lib/items/photo";
import { cn } from "@/lib/utils";
import { ItemPhotoPreviewDialog } from "@/components/item-photo-preview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type ItemFormInitial = {
  name: string;
  ownerMessage: string | null;
  rewardNote: string | null;
  photoUrl?: string | null;
};

export type ItemFieldsProps = {
  item?: ItemFormInitial;
  nameRequired?: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  onPhotoFileChange?: (file: File | null) => void;
  onRemovePhotoChange?: (removed: boolean) => void;
};

export function ItemFields({
  item,
  nameRequired = true,
  onDirtyChange,
  onPhotoFileChange,
  onRemovePhotoChange,
}: ItemFieldsProps) {
  const [name, setName] = useState(item?.name ?? "");
  const [message, setMessage] = useState(item?.ownerMessage ?? "");
  const [reward, setReward] = useState(item?.rewardNote ?? "");
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    item?.photoUrl ?? null,
  );
  const [hasNewPhoto, setHasNewPhoto] = useState(false);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const nameId = useId();
  const messageId = useId();
  const helpId = useId();
  const rewardId = useId();
  const photoId = useId();

  const dirty =
    name !== (item?.name ?? "") ||
    message !== (item?.ownerMessage ?? "") ||
    reward !== (item?.rewardNote ?? "") ||
    hasNewPhoto ||
    photoRemoved;

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    return () => {
      if (hasNewPhoto && previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [hasNewPhoto, previewUrl]);

  function applyPhotoFile(file: File): boolean {
    const validationError = checkItemPhotoFile(file);
    if (validationError) {
      toast.error(validationError);
      return false;
    }

    if (hasNewPhoto && previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    const nextUrl = URL.createObjectURL(file);
    setPreviewUrl(nextUrl);
    setHasNewPhoto(true);
    setPhotoRemoved(false);
    onPhotoFileChange?.(file);
    onRemovePhotoChange?.(false);
    return true;
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!applyPhotoFile(file)) {
      e.target.value = "";
    }
  }

  function handleDragOver(e: React.DragEvent<HTMLButtonElement>) {
    e.preventDefault();
    if (!dragging) setDragging(true);
  }

  function handleDragLeave(e: React.DragEvent<HTMLButtonElement>) {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setDragging(false);
  }

  function handleDrop(e: React.DragEvent<HTMLButtonElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      applyPhotoFile(file);
    }
  }

  function handleRemovePhoto() {
    if (hasNewPhoto && previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setPreviewUrl(null);
    setPreviewOpen(false);
    setHasNewPhoto(false);
    const hadExisting = Boolean(item?.photoUrl);
    setPhotoRemoved(hadExisting);
    onPhotoFileChange?.(null);
    onRemovePhotoChange?.(hadExisting);
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={nameId} className="text-label">
          Item name
        </Label>
        <Input
          id={nameId}
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required={nameRequired}
          maxLength={80}
          placeholder="Black Jansport backpack"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={photoId} className="text-label">
          Photo (optional)
        </Label>
        <input
          ref={fileInputRef}
          id={photoId}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleFileChange}
        />

        {previewUrl ? (
          <div className="flex w-full flex-col gap-2">
            <div className="relative w-full overflow-hidden rounded-lg border bg-muted/20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt={name ? `Preview of ${name}` : "Item photo preview"}
                className="h-44 w-full object-cover sm:h-48"
              />
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                aria-label="Preview photo"
                title="Preview photo"
                className="absolute top-2 right-2 flex size-9 items-center justify-center rounded-md bg-black/70 text-white shadow-xs transition-colors after:absolute after:-inset-1 after:content-[''] hover:bg-black/85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <Expand aria-hidden="true" strokeWidth={1.75} className="size-4" />
              </button>
            </div>
            <div className="flex w-full flex-col gap-2">
              <Button
                type="button"
                variant="secondary"
                className="min-h-11 w-full"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImageUp aria-hidden="true" strokeWidth={1.75} className="size-4" />
                Replace
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-h-11 w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={handleRemovePhoto}
              >
                <Trash2 aria-hidden="true" strokeWidth={1.75} className="size-4" />
                Delete
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              dragging
                ? "border-primary bg-accent/50 text-foreground"
                : "border-border bg-muted/30 text-muted-foreground hover:border-primary/50 hover:bg-muted/50 hover:text-foreground",
            )}
          >
            <span className="flex size-10 items-center justify-center rounded-full border bg-background text-foreground shadow-xs">
              <Camera aria-hidden="true" strokeWidth={1.75} className="size-5" />
            </span>
            <span className="text-small font-medium text-foreground">
              Add a photo
            </span>
            <span className="text-caption text-muted-foreground">
              Tap or drag an image here
            </span>
          </button>
        )}

        <p className="text-small text-muted-foreground">
          We strip location data from every photo before saving.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={messageId} className="text-label">
          Message to the finder (optional)
        </Label>
        <Textarea
          id={messageId}
          name="ownerMessage"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={280}
          aria-describedby={helpId}
          placeholder="My school ID is inside. Thank you!"
        />
        <p
          id={helpId}
          className="flex justify-between text-small text-muted-foreground"
        >
          <span>Say why it matters. Don’t add your name or number.</span>
          <span className="tabular-nums">{message.length}/280</span>
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={rewardId} className="flex items-center gap-2 text-label">
          <Gift
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-5 text-reward-foreground"
          />
          Reward note (optional)
        </Label>
        <Input
          id={rewardId}
          name="rewardNote"
          value={reward}
          onChange={(e) => setReward(e.target.value)}
          placeholder="₱300"
          maxLength={60}
        />
      </div>

      <ItemPhotoPreviewDialog
        src={previewUrl}
        title={name.trim() || "Item photo"}
        alt={name ? `Full preview of ${name}` : "Item photo full preview"}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
      />
    </>
  );
}
