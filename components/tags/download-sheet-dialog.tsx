"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Download, Minus, Plus, Printer } from "lucide-react";
import { MAX_UNCLAIMED_TAGS } from "@/lib/limits";
import {
  DEFAULT_STICKER_SIZE,
  getStickerSizeSpec,
  type StickerSizeId,
} from "@/lib/tags/sticker-sizes";
import type { DashboardTagRow } from "@/lib/tags/types";
import { useTopLoading } from "@/lib/top-loader";
import { StatusBadge } from "@/components/status-badge";
import { StickerSizePicker } from "@/components/tags/sticker-size-picker";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { DrawerFooter } from "@/components/ui/drawer";
import {
  ResponsiveFormModal,
  useIsDesktop,
} from "@/components/ui/responsive-modal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type DownloadSheetDialogProps = {
  tags: DashboardTagRow[];
  unclaimedCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: "existing" | "blank";
};

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DownloadSheetDialog({
  tags,
  unclaimedCount,
  open,
  onOpenChange,
  defaultTab = "existing",
}: DownloadSheetDialogProps) {
  const router = useRouter();
  const isDesktop = useIsDesktop();
  const printableTags = tags.filter((t) => t.status !== "disabled");
  const activeTags = printableTags.filter((t) => t.status === "active");
  const unclaimedTags = printableTags.filter((t) => t.status === "unclaimed");

  const [size, setSize] = useState<StickerSizeId>(DEFAULT_STICKER_SIZE);
  const spec = getStickerSizeSpec(size);

  const [tab, setTab] = useState<"existing" | "blank">(
    printableTags.length === 0 ? "blank" : defaultTab,
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    activeTags.map((t) => t.id),
  );
  const remainingSlots = Math.max(0, MAX_UNCLAIMED_TAGS - unclaimedCount);
  const maxBlankNow = Math.min(spec.perSheet, remainingSlots);
  const [blankCount, setBlankCount] = useState<number>(() =>
    Math.min(6, Math.max(1, maxBlankNow)),
  );
  const [busy, setBusy] = useState(false);
  useTopLoading(busy);

  function handleSizeChange(nextSize: StickerSizeId) {
    const nextSpec = getStickerSizeSpec(nextSize);
    setSize(nextSize);
    const nextMax = Math.min(nextSpec.perSheet, remainingSlots);
    setBlankCount((prev) => Math.min(prev, Math.max(1, nextMax)));
  }

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      const defaultSpec = getStickerSizeSpec(DEFAULT_STICKER_SIZE);
      setSize(DEFAULT_STICKER_SIZE);
      setTab(printableTags.length === 0 ? "blank" : defaultTab);
      setSelectedIds(activeTags.map((t) => t.id));
      const rem = Math.max(0, MAX_UNCLAIMED_TAGS - unclaimedCount);
      setBlankCount(
        Math.min(6, Math.max(1, Math.min(defaultSpec.perSheet, rem))),
      );
    }
    onOpenChange(nextOpen);
  }

  function toggleId(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  async function handleDownload() {
    setBusy(true);
    try {
      const payload =
        tab === "existing"
          ? { mode: "existing", tagIds: selectedIds, size }
          : { mode: "blank", count: blankCount, size };

      const res = await fetch("/api/tags/sheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        toast.error(err?.error ?? "Couldn't generate the tag sheet.");
        return;
      }

      const blob = await res.blob();
      const dateStamp = new Date().toISOString().slice(0, 10);
      triggerBlobDownload(blob, `uli-tags-${size}-${dateStamp}.pdf`);

      toast.success(
        tab === "blank"
          ? `Generated ${blankCount} spare sticker${blankCount === 1 ? "" : "s"}.`
          : "Tag sheet downloaded.",
      );
      if (tab === "blank") {
        router.refresh();
      }
      onOpenChange(false);
    } catch {
      toast.error("Couldn't generate the tag sheet. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const canSubmit =
    !busy &&
    (tab === "existing" ? selectedIds.length > 0 : maxBlankNow > 0 && blankCount >= 1);

  const actionButton = (
    <Button
      type="button"
      disabled={!canSubmit}
      onClick={handleDownload}
      className="min-h-11"
    >
      <Download aria-hidden="true" strokeWidth={1.75} />
      {busy
        ? "Generating PDF…"
        : tab === "existing"
          ? `Download A4 PDF (${selectedIds.length})`
          : `Generate & download (${blankCount})`}
    </Button>
  );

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

  const existingPages = Math.max(1, Math.ceil(selectedIds.length / spec.perSheet));

  const content = (
    <div className="flex flex-col gap-4 px-4 pb-3 md:px-0 md:pb-0">
      <StickerSizePicker
        value={size}
        onChange={handleSizeChange}
        showPerSheet
        disabled={busy}
      />

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as "existing" | "blank")}
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="existing">Existing tags</TabsTrigger>
          <TabsTrigger value="blank">Spare blanks</TabsTrigger>
        </TabsList>

        <TabsContent value="existing" className="mt-2 flex flex-col gap-3">
          {printableTags.length === 0 ? (
            <p className="rounded-md border bg-muted/40 p-4 text-small text-muted-foreground">
              You don&apos;t have any active or spare tags yet. Switch to{" "}
              <strong className="font-medium text-foreground">
                Spare blanks
              </strong>{" "}
              to generate a sheet, or create a tag first.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-small text-muted-foreground tabular-nums">
                  {selectedIds.length} of {printableTags.length} selected
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeTags.length > 0 && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="min-h-10"
                      onClick={() =>
                        setSelectedIds(activeTags.map((t) => t.id))
                      }
                    >
                      Active ({activeTags.length})
                    </Button>
                  )}
                  {unclaimedTags.length > 0 && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="min-h-10"
                      onClick={() =>
                        setSelectedIds(unclaimedTags.map((t) => t.id))
                      }
                    >
                      Spare ({unclaimedTags.length})
                    </Button>
                  )}
                  {selectedIds.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="min-h-10"
                      onClick={() => setSelectedIds([])}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>

              <ul className="max-h-[38dvh] divide-y overflow-y-auto overscroll-contain rounded-md border md:max-h-64">
                {printableTags.map((tag) => {
                  const checked = selectedIds.includes(tag.id);
                  return (
                    <li
                      key={tag.id}
                      className={checked ? "bg-accent/50" : undefined}
                    >
                      <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-3 py-2.5 hover:bg-muted/40">
                        <span className="flex min-w-0 items-center gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleId(tag.id)}
                            className="size-5 shrink-0 accent-primary"
                          />
                          <span className="flex min-w-0 flex-col">
                            <span className="truncate text-small font-medium text-foreground">
                              {tag.item?.name ?? "Spare sticker"}
                            </span>
                            <span className="font-mono text-caption text-muted-foreground">
                              {tag.code}
                            </span>
                          </span>
                        </span>
                        <span className="shrink-0">
                          <StatusBadge status={tag.displayStatus} />
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              {selectedIds.length > 0 && (
                <p className="text-caption text-muted-foreground tabular-nums">
                  Prints on {existingPages} A4{" "}
                  {existingPages === 1 ? "page" : "pages"} ({spec.perSheet}{" "}
                  {spec.label.toLowerCase()} stickers per page) · Print at 100%
                  (Actual size).
                </p>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="blank" className="mt-2 flex flex-col gap-4">
          <p className="flex items-start gap-2.5 rounded-md bg-accent px-3.5 py-2.5 text-small text-accent-foreground">
            <Printer
              aria-hidden="true"
              strokeWidth={1.75}
              className="mt-0.5 size-4 shrink-0"
            />
            <span>
              Prints on 1 A4 page — up to {spec.perSheet} {spec.label.toLowerCase()}{" "}
              stickers fit on a full sheet. Print at 100% (Actual size).
            </span>
          </p>

          <p className="text-small text-muted-foreground">
            Print extra QR stickers now, then stick and scan one later to attach
            an item.
          </p>

          <div className="flex items-center justify-between rounded-md border bg-muted/30 px-4 py-3 text-small">
            <span>Spare slots used</span>
            <span className="font-medium tabular-nums">
              {unclaimedCount} of {MAX_UNCLAIMED_TAGS}
            </span>
          </div>

          {maxBlankNow === 0 ? (
            <p className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-small text-destructive">
              You already have {MAX_UNCLAIMED_TAGS} spare unclaimed stickers.
              Claim or discard some before generating more.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              <span className="text-label">How many spare stickers?</span>
              <div className="grid grid-cols-3 gap-2">
                {[3, 6, 12]
                  .filter((n) => n <= maxBlankNow)
                  .map((preset) => (
                    <Button
                      key={preset}
                      type="button"
                      variant={blankCount === preset ? "default" : "secondary"}
                      className="min-h-11 tabular-nums"
                      onClick={() => setBlankCount(preset)}
                    >
                      {preset}
                    </Button>
                  ))}
                {![3, 6, 12].includes(maxBlankNow) && (
                  <Button
                    type="button"
                    variant={blankCount === maxBlankNow ? "default" : "secondary"}
                    className="min-h-11 tabular-nums"
                    onClick={() => setBlankCount(maxBlankNow)}
                  >
                    {maxBlankNow} (max)
                  </Button>
                )}
              </div>
              <div className="flex items-center justify-between rounded-md border bg-background p-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="min-h-11 min-w-11"
                  disabled={blankCount <= 1}
                  onClick={() => setBlankCount((c) => Math.max(1, c - 1))}
                  aria-label="Decrease sticker count"
                >
                  <Minus aria-hidden="true" strokeWidth={1.75} className="size-4" />
                </Button>
                <span className="text-small font-medium tabular-nums">
                  {blankCount} {blankCount === 1 ? "sticker" : "stickers"}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="min-h-11 min-w-11"
                  disabled={blankCount >= maxBlankNow}
                  onClick={() =>
                    setBlankCount((c) => Math.min(maxBlankNow, c + 1))
                  }
                  aria-label="Increase sticker count"
                >
                  <Plus aria-hidden="true" strokeWidth={1.75} className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );

  return (
    <ResponsiveFormModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Download tag sheet"
      description="Download an A4 PDF with cut lines ready for any printer."
      busy={busy}
      maxWidthClassName="sm:max-w-[520px]"
    >
      {isDesktop ? (
        <div className="flex flex-col gap-4">
          {content}
          <DialogFooter>
            {cancelButton}
            {actionButton}
          </DialogFooter>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto overscroll-contain">{content}</div>
          <DrawerFooter className="border-t bg-popover pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {actionButton}
            {cancelButton}
          </DrawerFooter>
        </div>
      )}
    </ResponsiveFormModal>
  );
}

export function DownloadSheetTrigger({
  onClick,
  variant = "secondary",
  label = "Download tag sheet",
}: {
  onClick: () => void;
  variant?: "default" | "secondary";
  label?: string;
}) {
  return (
    <Button
      type="button"
      variant={variant}
      onClick={onClick}
      className="min-h-11"
    >
      <Printer aria-hidden="true" strokeWidth={1.75} />
      {label}
    </Button>
  );
}
