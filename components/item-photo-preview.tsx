"use client";

import { useState } from "react";
import { Expand } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ItemPhotoPreviewDialogProps = {
  src: string | null;
  title: string;
  alt?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ItemPhotoPreviewDialog({
  src,
  title,
  alt,
  open,
  onOpenChange,
}: ItemPhotoPreviewDialogProps) {
  const displayTitle = title.trim() || "Item photo";

  return (
    <Dialog open={open && Boolean(src)} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>{displayTitle}</DialogTitle>
          <DialogDescription>Full photo preview.</DialogDescription>
        </DialogHeader>
        {src && (
          <div className="flex justify-center overflow-hidden rounded-lg border bg-muted/30">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt ?? `Full preview of ${displayTitle}`}
              className="max-h-[70dvh] w-auto object-contain"
            />
          </div>
        )}
        <DialogFooter>
          <Button
            type="button"
            className="min-h-11"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type ItemPhotoFrameProps = {
  src: string;
  name: string;
  imgClassName?: string;
  containerClassName?: string;
};

export function ItemPhotoFrame({
  src,
  name,
  imgClassName,
  containerClassName,
}: ItemPhotoFrameProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Preview photo of ${name}`}
        title="Preview photo"
        className={cn(
          "group relative block w-full cursor-pointer overflow-hidden rounded-md border bg-muted/20 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          containerClassName,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={name}
          className={cn("max-h-64 w-full object-cover", imgClassName)}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 right-2 flex size-9 items-center justify-center rounded-md bg-black/70 text-white shadow-xs transition-colors group-hover:bg-black/85"
        >
          <Expand strokeWidth={1.75} className="size-4" />
        </span>
      </button>

      <ItemPhotoPreviewDialog
        src={src}
        title={name}
        alt={`Full preview of ${name}`}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
