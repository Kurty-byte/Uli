"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Download, Expand, FileText } from "lucide-react";
import { buildTagUrl } from "@/lib/tags/sticker";
import {
  DEFAULT_STICKER_SIZE,
  getStickerSizeSpec,
  type StickerSizeId,
} from "@/lib/tags/sticker-sizes";
import { cn } from "@/lib/utils";
import { TagSticker } from "@/components/tag-sticker";
import { StickerSizePicker } from "@/components/tags/sticker-size-picker";
import { Button } from "@/components/ui/button";
import { ResponsiveFormModal } from "@/components/ui/responsive-modal";

function getQrBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(
    /\/+$/,
    "",
  );
  if (configured) return configured;
  return window.location.origin;
}

const PREVIEW_FRAME_CLASSES: Record<StickerSizeId, string> = {
  s: "w-40 p-3 gap-1.5",
  m: "w-48 p-3.5 gap-2",
  l: "w-56 p-4 gap-2",
};

const PREVIEW_QR_CLASSES: Record<StickerSizeId, string> = {
  s: "size-28",
  m: "size-36",
  l: "size-44",
};

export function ScannableStickerPreview({
  code,
  size = DEFAULT_STICKER_SIZE,
  className,
}: {
  code: string;
  size?: StickerSizeId;
  className?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const spec = getStickerSizeSpec(size);

  useEffect(() => {
    let active = true;
    const url = buildTagUrl(code, getQrBaseUrl());
    QRCode.toDataURL(url, {
      errorCorrectionLevel: "Q",
      margin: 2,
      width: 320,
      color: { dark: "#000000", light: "#ffffff" },
    })
      .then((res) => {
        if (active) setDataUrl(res);
      })
      .catch(() => {
        // fallback to decorative TagSticker
      });
    return () => {
      active = false;
    };
  }, [code]);

  if (!dataUrl) {
    return <TagSticker code={code} className={cn("w-48 border", className)} />;
  }

  const displayUrl = getQrBaseUrl();

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={cn(
          "flex flex-col items-center rounded-md border border-dashed border-neutral-400 bg-white text-black shadow-sm transition-all",
          PREVIEW_FRAME_CLASSES[size],
          className,
        )}
      >
        {!spec.compact && (
          <p className="w-full truncate text-center text-[11px] leading-tight font-medium text-neutral-700">
            {displayUrl}
          </p>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={dataUrl}
          alt={`QR code for tag ${code}`}
          className={cn("transition-all", PREVIEW_QR_CLASSES[size])}
        />
        <p className="font-mono text-code">{code}</p>
        <p className="text-caption">
          {spec.compact ? "Scan · uli" : "Scan to return · uli"}
        </p>
      </div>
      <p className="text-caption text-muted-foreground tabular-nums">
        {spec.label} · {spec.sizeMm} × {spec.sizeMm} mm
      </p>
    </div>
  );
}

export function TagStickerModal({
  open,
  onOpenChange,
  tagId,
  code,
  itemName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tagId: string;
  code: string;
  itemName: string;
}) {
  const [size, setSize] = useState<StickerSizeId>(DEFAULT_STICKER_SIZE);
  const spec = getStickerSizeSpec(size);

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setSize(DEFAULT_STICKER_SIZE);
    }
    onOpenChange(nextOpen);
  }

  return (
    <ResponsiveFormModal
      open={open}
      onOpenChange={handleOpenChange}
      title={itemName}
      description="Pick a sticker size to print, or scan with any phone camera."
    >
      <div className="flex flex-col items-center gap-4 px-4 pb-5 md:px-0 md:pb-0">
        <ScannableStickerPreview code={code} size={size} />
        <StickerSizePicker value={size} onChange={setSize} />
        <div className="flex w-full flex-col gap-2 sm:flex-row">
          <Button asChild variant="secondary" className="min-h-11 flex-1">
            <a href={`/api/tags/${tagId}/sticker?format=png`} download>
              <Download aria-hidden="true" strokeWidth={1.75} />
              Download PNG
            </a>
          </Button>
          <Button asChild variant="secondary" className="min-h-11 flex-1">
            <a
              href={`/api/tags/${tagId}/sticker?format=pdf&size=${size}`}
              download
            >
              <FileText aria-hidden="true" strokeWidth={1.75} />
              Download PDF ({spec.shortLabel})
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
    </ResponsiveFormModal>
  );
}

export function TagQrPreviewButton({
  tagId,
  code,
  itemName,
}: {
  tagId: string;
  code: string;
  itemName: string;
}) {
  const [open, setOpen] = useState(false);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const url = buildTagUrl(code, getQrBaseUrl());
    QRCode.toDataURL(url, {
      errorCorrectionLevel: "Q",
      margin: 1,
      width: 160,
      color: { dark: "#000000", light: "#ffffff" },
    })
      .then((res) => {
        if (active) setThumbUrl(res);
      })
      .catch(() => {
        // fallback to TagSticker mark
      });
    return () => {
      active = false;
    };
  }, [code]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Enlarge QR code for ${code}`}
        className="group relative flex size-20 shrink-0 items-center justify-center rounded-md border bg-white p-1.5 text-black transition-shadow hover:ring-2 hover:ring-primary/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {thumbUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={thumbUrl}
            alt={`QR code for ${code}`}
            className="size-full object-contain"
          />
        ) : (
          <TagSticker code={code} variant="mark" className="size-full" />
        )}
        <span
          aria-hidden="true"
          className="absolute right-1 bottom-1 flex size-5 items-center justify-center rounded bg-black/75 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <Expand className="size-3" />
        </span>
      </button>

      <TagStickerModal
        open={open}
        onOpenChange={setOpen}
        tagId={tagId}
        code={code}
        itemName={itemName}
      />
    </>
  );
}

export function TagPdfDownloadButton({
  tagId,
  code,
  itemName,
  label = "PDF",
  size = "sm",
}: {
  tagId: string;
  code: string;
  itemName: string;
  label?: string;
  size?: "sm" | "default";
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size={size}
        className="min-h-11"
        onClick={() => setOpen(true)}
      >
        <FileText aria-hidden="true" strokeWidth={1.75} />
        {label}
      </Button>

      <TagStickerModal
        open={open}
        onOpenChange={setOpen}
        tagId={tagId}
        code={code}
        itemName={itemName}
      />
    </>
  );
}
