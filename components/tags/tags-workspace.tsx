"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CircleCheck,
  LayoutGrid,
  List,
  Package,
  Plus,
  Printer,
  ScanLine,
  Search,
  X,
} from "lucide-react";
import { MAX_ACTIVE_TAGS } from "@/lib/limits";
import {
  formatWhen,
  type DashboardTagRow,
  type DisplayTagStatus,
  type OwnerItemOption,
  type StatusCounts,
} from "@/lib/tags/types";
import { cn } from "@/lib/utils";
import { LostModeSwitch } from "@/components/dashboard-actions";
import { EmptyTagsIllustration } from "@/components/illustrations";
import { NewTagDialog } from "@/components/item-form-dialog";
import { ItemPhotoPreviewDialog } from "@/components/item-photo-preview";
import { StatusBadge } from "@/components/status-badge";
import { TagSticker } from "@/components/tag-sticker";
import { ClaimTagDialog } from "@/components/tags/claim-tag-dialog";
import {
  DownloadSheetDialog,
  DownloadSheetTrigger,
} from "@/components/tags/download-sheet-dialog";
import { ScanToClaimDialog } from "@/components/tags/scan-to-claim-dialog";
import { TagRowMenu } from "@/components/tags/tag-row-menu";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type FilterValue = "all" | DisplayTagStatus;

type TagsWorkspaceProps = {
  userId: string;
  tags: DashboardTagRow[];
  counts: StatusCounts;
  ownerItems: OwnerItemOption[];
};

const FILTER_OPTIONS: Array<{
  value: FilterValue;
  label: string;
  countKey: keyof StatusCounts;
}> = [
  { value: "all", label: "All", countKey: "all" },
  { value: "lost", label: "Lost", countKey: "lost" },
  { value: "active", label: "Active", countKey: "active" },
  { value: "unclaimed", label: "Unclaimed", countKey: "unclaimed" },
  { value: "disabled", label: "Disabled", countKey: "disabled" },
];

export function TagsWorkspace({
  userId,
  tags,
  counts,
  ownerItems,
}: TagsWorkspaceProps) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [newTagOpen, setNewTagOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetTab, setSheetTab] = useState<"existing" | "blank">("existing");
  const [claimTarget, setClaimTarget] = useState<{
    code: string;
    fromScanner: boolean;
  } | null>(null);
  const [photoPreview, setPhotoPreview] = useState<{
    src: string;
    name: string;
  } | null>(null);
  const [fabOpen, setFabOpen] = useState(false);
  const fabTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!fabOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFabOpen(false);
        fabTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fabOpen]);

  const atLimit = counts.active >= MAX_ACTIVE_TAGS;
  const showSearch = tags.length >= 6;

  const visibleFilters = FILTER_OPTIONS.filter(
    (opt) => opt.value === "all" || counts[opt.countKey] > 0,
  );
  const effectiveFilter: FilterValue = visibleFilters.some(
    (opt) => opt.value === filter,
  )
    ? filter
    : "all";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tags.filter((tag) => {
      if (effectiveFilter !== "all" && tag.displayStatus !== effectiveFilter) {
        return false;
      }
      if (!q) return true;
      const itemName = tag.item?.name.toLowerCase() ?? "";
      return (
        itemName.includes(q) || tag.code.toLowerCase().includes(q)
      );
    });
  }, [tags, effectiveFilter, query]);

  function openSheet(tab: "existing" | "blank") {
    setSheetTab(tab);
    setSheetOpen(true);
  }

  return (
    <>
      <div className={cn("flex flex-col gap-6", tags.length > 0 && "pb-16 lg:pb-0")}>
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-h1 font-semibold tracking-tight">
            Your tags
          </h1>
          <p className="text-muted-foreground">
            Turn on lost mode if you lose something. Finders will see it.
          </p>
        </div>
        <div className="hidden lg:flex lg:items-center lg:gap-2">
          <Button
            type="button"
            disabled={atLimit}
            onClick={() => setNewTagOpen(true)}
            className="min-h-11"
          >
            <Plus aria-hidden="true" strokeWidth={1.75} />
            New tag
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={atLimit}
            onClick={() => setScanOpen(true)}
            className="min-h-11"
          >
            <ScanLine aria-hidden="true" strokeWidth={1.75} />
            Scan QR to claim
          </Button>
          <DownloadSheetTrigger onClick={() => openSheet("existing")} />
        </div>
      </div>

      {/* Bento summary strip (mobile + desktop) */}
      {tags.length > 0 && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {/* Tile 1: Living Status */}
          {counts.lost > 0 ? (
            <div className="col-span-2 flex items-center justify-between gap-4 rounded-xl border border-lost-foreground/25 bg-lost/50 p-4 lg:col-span-1">
              <div className="flex flex-col gap-1">
                <span className="flex items-center gap-2 font-mono text-caption uppercase tracking-[0.06em] text-lost-foreground">
                  <span aria-hidden="true" className="relative flex size-2">
                    <span className="animate-lost-pulse absolute inline-flex size-full rounded-full bg-lost-foreground/50" />
                    <span className="relative inline-flex size-2 rounded-full bg-lost-foreground" />
                  </span>
                  Lost mode active
                </span>
                <p className="font-display text-h3 font-semibold text-lost-foreground">
                  {counts.lost} {counts.lost === 1 ? "item" : "items"} marked lost
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="min-h-11 shrink-0"
                onClick={() => setFilter("lost")}
              >
                Filter lost
              </Button>
            </div>
          ) : counts.active > 0 ? (
            <div className="col-span-2 flex items-center gap-3.5 rounded-xl border border-success-foreground/20 bg-success/45 p-4 lg:col-span-1">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground">
                <CircleCheck aria-hidden="true" strokeWidth={1.75} className="size-5" />
              </span>
              <div className="flex flex-col gap-0.5">
                <p className="font-display text-h3 font-semibold text-success-foreground">
                  All {counts.active} {counts.active === 1 ? "item" : "items"} safe
                </p>
                <p className="text-small text-success-foreground/85">
                  No tags in lost mode.
                </p>
              </div>
            </div>
          ) : (
            <div className="col-span-2 flex flex-col justify-center gap-1 rounded-xl border bg-surface-warm p-4 lg:col-span-1">
              <p className="font-display text-h3 font-semibold text-foreground">
                Ready to claim
              </p>
              <p className="text-small text-muted-foreground">
                {counts.unclaimed} spare {counts.unclaimed === 1 ? "sticker" : "stickers"} waiting.
              </p>
            </div>
          )}

          {/* Tile 2: Active slots */}
          <div className="flex flex-col justify-between gap-2.5 rounded-xl border bg-card p-4 shadow-sm dark:shadow-none">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-caption uppercase tracking-[0.06em] text-muted-foreground">
                Active slots
              </span>
              <span className="font-mono text-h4 font-semibold text-foreground tabular-nums">
                {counts.active}/{MAX_ACTIVE_TAGS}
              </span>
            </div>
            <Progress
              value={Math.min(100, (counts.active / MAX_ACTIVE_TAGS) * 100)}
              aria-label="Active tags used"
            />
          </div>

          {/* Tile 3: Spare stickers / Print sheet */}
          <div className="flex flex-col justify-between gap-2 rounded-xl border bg-card p-4 shadow-sm dark:shadow-none">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-caption uppercase tracking-[0.06em] text-muted-foreground">
                Spare stickers
              </span>
              <span className="font-mono text-h4 font-semibold text-foreground tabular-nums">
                {counts.unclaimed}
              </span>
            </div>
            <button
              type="button"
              onClick={() => openSheet(counts.unclaimed > 0 ? "existing" : "blank")}
              className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-small font-medium text-primary underline-offset-4 hover:underline"
            >
              <Printer aria-hidden="true" strokeWidth={1.75} className="size-4" />
              Print sheet
            </button>
          </div>
        </div>
      )}

      {/* 15/15 active limit banner */}
      {atLimit && (
        <Alert>
          <AlertCircle aria-hidden="true" strokeWidth={1.75} />
          <AlertTitle>All {MAX_ACTIVE_TAGS} active tag slots are in use</AlertTitle>
          <AlertDescription>
            Disable an unused tag to free up a slot before creating or claiming
            another one.
          </AlertDescription>
        </Alert>
      )}

      {/* Empty state (0 tags) */}
      {tags.length === 0 ? (
        <div className="relative flex flex-col items-start gap-6 overflow-hidden rounded-xl border bg-card p-6 shadow-sm sm:p-10 dark:shadow-none">
          <div
            aria-hidden="true"
            className="bg-dot-grid pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-50"
          />
          <EmptyTagsIllustration className="relative h-24 w-28" />
          <div className="relative flex flex-col gap-1.5">
            <h2 className="font-display text-h2 font-semibold">No tags yet</h2>
            <p className="max-w-[54ch] text-muted-foreground">
              Cover an item right away with a new QR tag, or print a sheet of
              spare blank stickers to stick and scan later.
            </p>
          </div>
          <div className="relative flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
            <Button
              type="button"
              onClick={() => setNewTagOpen(true)}
              className="min-h-11"
            >
              <Plus aria-hidden="true" strokeWidth={1.75} />
              Create your first tag
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={atLimit}
              onClick={() => setScanOpen(true)}
              className="min-h-11"
            >
              <ScanLine aria-hidden="true" strokeWidth={1.75} />
              Scan QR to claim
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => openSheet("blank")}
              className="min-h-11"
            >
              <Printer aria-hidden="true" strokeWidth={1.75} />
              Print spare blank stickers
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Filters, search & desktop view toggle */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="group"
              aria-label="Filter tags by status"
              className="flex flex-wrap gap-2"
            >
              {visibleFilters.map((opt) => {
                const selected = effectiveFilter === opt.value;
                const isLostPill = opt.value === "lost";
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setFilter(opt.value)}
                    className={cn(
                      "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-small font-medium transition-[color,background-color,border-color,transform] active:scale-[0.98]",
                      selected
                        ? isLostPill
                          ? "border-lost-foreground/30 bg-lost text-lost-foreground"
                          : "border-primary bg-primary text-primary-foreground"
                        : isLostPill
                          ? "border-lost-foreground/25 bg-card text-lost-foreground hover:bg-lost/60"
                          : "border-border bg-card text-foreground hover:bg-surface-warm",
                    )}
                  >
                    <span>{opt.label}</span>
                    <span className="tabular-nums opacity-80">
                      {counts[opt.countKey]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {showSearch && (
                <div className="relative w-full sm:w-64">
                  <Search
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search item or code"
                    aria-label="Search tags by item name or code"
                    className="min-h-11 pr-10 pl-9"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                    >
                      <X aria-hidden="true" className="size-4" />
                    </button>
                  )}
                </div>
              )}

              <div
                role="group"
                aria-label="Layout view"
                className="hidden rounded-lg border bg-card p-1 shadow-xs md:inline-flex dark:shadow-none"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === "cards"}
                  onClick={() => setViewMode("cards")}
                  className={cn(
                    "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md px-3 text-small font-medium transition-colors",
                    viewMode === "cards"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <LayoutGrid aria-hidden="true" strokeWidth={1.75} className="size-4" />
                  Cards
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "table"}
                  onClick={() => setViewMode("table")}
                  className={cn(
                    "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md px-3 text-small font-medium transition-colors",
                    viewMode === "table"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <List aria-hidden="true" strokeWidth={1.75} className="size-4" />
                  Table
                </button>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-start gap-3 rounded-xl border bg-card p-6 shadow-sm dark:shadow-none">
              <p className="font-medium">No tags match your filter.</p>
              <Button
                type="button"
                variant="secondary"
                className="min-h-11"
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                }}
              >
                Reset filters
              </Button>
            </div>
          ) : (
            <>
              {/* Tactile Luggage Tag card grid (always mobile, default on desktop) */}
              <ul
                className={cn(
                  "grid gap-4 md:grid-cols-2 xl:grid-cols-3",
                  viewMode === "table" && "md:hidden",
                )}
              >
                {filtered.map((tag) => (
                  <li
                    key={tag.id}
                    className={cn(
                      "flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm ring-1 ring-inset ring-white/60 transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)] dark:ring-white/[0.04] dark:shadow-none",
                      tag.displayStatus === "lost" &&
                        "border-t-2 border-t-lost-foreground/60",
                    )}
                  >
                    <ItemBanner
                      tag={tag}
                      onPreviewPhoto={(src, name) =>
                        setPhotoPreview({ src, name })
                      }
                    />
                    <div className="flex flex-1 flex-col gap-4 p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-3">
                          <ItemThumbnail
                            tag={tag}
                            className="max-md:hidden"
                            onPreviewPhoto={(src, name) =>
                              setPhotoPreview({ src, name })
                            }
                          />
                          <div className="min-w-0">
                            <TagNameCell
                              tag={tag}
                              onClaim={() =>
                                setClaimTarget({
                                  code: tag.code,
                                  fromScanner: false,
                                })
                              }
                            />
                          </div>
                        </div>
                        <TagRowMenu
                          userId={userId}
                          tag={tag}
                          ownerItems={ownerItems}
                          activeCount={counts.active}
                        />
                      </div>

                      <div className="flex items-center gap-3 border-t border-dashed border-border pt-3.5">
                        <TagSticker
                          code={tag.code}
                          variant="mark"
                          className="size-11 shrink-0"
                        />
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={tag.displayStatus} />
                            <span className="font-mono text-small text-foreground">
                              {tag.code}
                            </span>
                          </div>
                          <p className="text-caption text-muted-foreground">
                            Last scan: {formatWhen(tag.lastScanAt)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {tag.item && tag.status === "active" && (
                      <div className="border-t bg-surface-warm/70 px-5 py-3">
                        <LostModeSwitch
                          itemId={tag.item.id}
                          itemName={tag.item.name}
                          defaultOn={Boolean(tag.item.lostAt)}
                        />
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              {/* Desktop semantic table (optional view) */}
              <div
                className={cn(
                  "hidden overflow-hidden rounded-xl border bg-card shadow-sm dark:shadow-none",
                  viewMode === "table" && "md:block",
                )}
              >
                <Table>
                  <TableHeader className="bg-surface-warm/60">
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Item</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Tag code</TableHead>
                      <TableHead>Last scan</TableHead>
                      <TableHead>Lost mode</TableHead>
                      <TableHead>
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((tag) => (
                      <TableRow key={tag.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <ItemThumbnail
                              tag={tag}
                              onPreviewPhoto={(src, name) =>
                                setPhotoPreview({ src, name })
                              }
                            />
                            <TagNameCell
                              tag={tag}
                              onClaim={() =>
                                setClaimTarget({
                                  code: tag.code,
                                  fromScanner: false,
                                })
                              }
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={tag.displayStatus} />
                        </TableCell>
                        <TableCell className="font-mono text-small">
                          {tag.code}
                        </TableCell>
                        <TableCell className="text-small whitespace-nowrap">
                          {formatWhen(tag.lastScanAt)}
                        </TableCell>
                        <TableCell>
                          {tag.item && tag.status === "active" ? (
                            <LostModeSwitch
                              itemId={tag.item.id}
                              itemName={tag.item.name}
                              defaultOn={Boolean(tag.item.lostAt)}
                            />
                          ) : (
                            <span className="text-small text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <TagRowMenu
                            userId={userId}
                            tag={tag}
                            ownerItems={ownerItems}
                            activeCount={counts.active}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </>
      )}

      {/* Controlled modals */}
      <NewTagDialog
        userId={userId}
        disabled={atLimit}
        open={newTagOpen}
        onOpenChange={setNewTagOpen}
      />

      {sheetOpen && (
        <DownloadSheetDialog
          tags={tags}
          unclaimedCount={counts.unclaimed}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          defaultTab={sheetTab}
        />
      )}

      <ScanToClaimDialog
        open={scanOpen}
        onOpenChange={setScanOpen}
        onClaimableFound={(code) =>
          setClaimTarget({ code, fromScanner: true })
        }
      />

      {claimTarget && (
        <ClaimTagDialog
          userId={userId}
          tagCode={claimTarget.code}
          ownerItems={ownerItems}
          activeCount={counts.active}
          open={Boolean(claimTarget)}
          onOpenChange={(open) => {
            if (!open) setClaimTarget(null);
          }}
          showSuccessStep={claimTarget.fromScanner}
          onScanAnother={
            claimTarget.fromScanner ? () => setScanOpen(true) : undefined
          }
        />
      )}

      <ItemPhotoPreviewDialog
        src={photoPreview?.src ?? null}
        title={photoPreview?.name ?? "Item photo"}
        alt={
          photoPreview ? `Full preview of ${photoPreview.name}` : undefined
        }
        open={Boolean(photoPreview)}
        onOpenChange={(open) => {
          if (!open) setPhotoPreview(null);
        }}
      />

      </div>

      {/* Mobile/tablet speed-dial FAB above BottomNav (Tags page only, non-empty state) */}
      {tags.length > 0 && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setFabOpen(false)}
            className={cn(
              "fixed inset-0 z-30 bg-black/20 transition-opacity duration-150 ease-out motion-reduce:transition-none lg:hidden",
              fabOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
            )}
          />
          <div
            style={{ bottom: "calc(5rem + env(safe-area-inset-bottom))" }}
            className="pointer-events-none fixed right-4 z-40 flex flex-col items-end gap-3 lg:hidden"
          >
            <div
              role="menu"
              aria-label="Tag actions"
              aria-hidden={!fabOpen}
              inert={!fabOpen}
              className={cn(
                "flex flex-col items-end gap-2.5",
                fabOpen ? "pointer-events-auto" : "pointer-events-none",
              )}
            >
              <div
                role="none"
                className={cn(
                  "origin-bottom-right transition-[opacity,translate,scale] motion-reduce:transition-none motion-reduce:delay-0",
                  fabOpen
                    ? "translate-y-0 scale-100 opacity-100 delay-[70ms] duration-200 ease-out"
                    : "translate-y-3 scale-95 opacity-0 delay-0 duration-150 ease-in",
                )}
              >
                <Button
                  type="button"
                  variant="secondary"
                  role="menuitem"
                  tabIndex={fabOpen ? 0 : -1}
                  className="min-h-11 rounded-full border px-4 shadow-md dark:shadow-none"
                  onClick={() => {
                    setFabOpen(false);
                    openSheet("existing");
                  }}
                >
                  <Printer aria-hidden="true" strokeWidth={1.75} />
                  Download tag sheet
                </Button>
              </div>
              <div
                role="none"
                className={cn(
                  "origin-bottom-right transition-[opacity,translate,scale] motion-reduce:transition-none motion-reduce:delay-0",
                  fabOpen
                    ? "translate-y-0 scale-100 opacity-100 delay-[35ms] duration-200 ease-out"
                    : "translate-y-2.5 scale-95 opacity-0 delay-[15ms] duration-150 ease-in",
                )}
              >
                <Button
                  type="button"
                  variant="secondary"
                  role="menuitem"
                  disabled={atLimit}
                  tabIndex={fabOpen ? 0 : -1}
                  className="min-h-11 rounded-full border px-4 shadow-md dark:shadow-none"
                  onClick={() => {
                    setFabOpen(false);
                    setScanOpen(true);
                  }}
                >
                  <ScanLine aria-hidden="true" strokeWidth={1.75} />
                  {atLimit
                    ? `Scan QR (${MAX_ACTIVE_TAGS}/${MAX_ACTIVE_TAGS})`
                    : "Scan QR to claim"}
                </Button>
              </div>
              <div
                role="none"
                className={cn(
                  "origin-bottom-right transition-[opacity,translate,scale] motion-reduce:transition-none motion-reduce:delay-0",
                  fabOpen
                    ? "translate-y-0 scale-100 opacity-100 delay-0 duration-200 ease-out"
                    : "translate-y-2 scale-95 opacity-0 delay-[30ms] duration-150 ease-in",
                )}
              >
                <Button
                  type="button"
                  role="menuitem"
                  disabled={atLimit}
                  tabIndex={fabOpen ? 0 : -1}
                  className="min-h-11 rounded-full px-4 shadow-md dark:shadow-none"
                  onClick={() => {
                    setFabOpen(false);
                    setNewTagOpen(true);
                  }}
                >
                  <Plus aria-hidden="true" strokeWidth={1.75} />
                  {atLimit ? `New tag (${MAX_ACTIVE_TAGS}/${MAX_ACTIVE_TAGS})` : "New tag"}
                </Button>
              </div>
            </div>
            <Button
              ref={fabTriggerRef}
              type="button"
              size="icon"
              aria-expanded={fabOpen}
              aria-haspopup="menu"
              aria-label={fabOpen ? "Close tag actions" : "Tag actions"}
              onClick={() => setFabOpen((o) => !o)}
              className="pointer-events-auto size-14 animate-[fab-enter_180ms_ease-out_backwards] rounded-full shadow-md transition-[background-color,color,scale] duration-150 ease-out active:scale-95 motion-reduce:animate-none motion-reduce:transition-none motion-reduce:active:scale-100 dark:shadow-none"
            >
              <Plus
                aria-hidden="true"
                strokeWidth={2}
                className={cn(
                  "size-6 transition-transform duration-200 ease-out motion-reduce:transition-none",
                  fabOpen && "rotate-45",
                )}
              />
            </Button>
          </div>
        </>
      )}
    </>
  );
}

/** Mobile-only (<768px) top banner for card tiles: 16:9 photo, or a short icon placeholder. */
function ItemBanner({
  tag,
  onPreviewPhoto,
}: {
  tag: DashboardTagRow;
  onPreviewPhoto: (src: string, name: string) => void;
}) {
  if (tag.item?.photoUrl) {
    const { photoUrl, name } = tag.item;
    return (
      <button
        type="button"
        onClick={() => onPreviewPhoto(photoUrl, name)}
        aria-label={`Preview photo of ${name}`}
        className="group block aspect-video w-full cursor-pointer overflow-hidden border-b bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset md:hidden"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoUrl}
          alt={name}
          className="size-full object-cover transition-opacity group-hover:opacity-85"
        />
      </button>
    );
  }
  return (
    <div className="flex h-20 items-center justify-center border-b bg-muted/40 text-muted-foreground md:hidden">
      {tag.status === "unclaimed" ? (
        <ScanLine aria-hidden="true" strokeWidth={1.75} className="size-7" />
      ) : (
        <Package aria-hidden="true" strokeWidth={1.75} className="size-7" />
      )}
    </div>
  );
}

function ItemThumbnail({
  tag,
  className,
  onPreviewPhoto,
}: {
  tag: DashboardTagRow;
  className?: string;
  onPreviewPhoto: (src: string, name: string) => void;
}) {
  if (tag.item?.photoUrl) {
    const { photoUrl, name } = tag.item;
    return (
      <button
        type="button"
        onClick={() => onPreviewPhoto(photoUrl, name)}
        aria-label={`Preview photo of ${name}`}
        title="Preview photo"
        className={cn(
          "group relative size-10 shrink-0 cursor-pointer overflow-hidden rounded-md border focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          className,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoUrl}
          alt={name}
          className="size-full object-cover transition-opacity group-hover:opacity-85"
        />
      </button>
    );
  }
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-muted-foreground",
        className,
      )}
    >
      {tag.status === "unclaimed" ? (
        <ScanLine aria-hidden="true" strokeWidth={1.75} className="size-5" />
      ) : (
        <Package aria-hidden="true" strokeWidth={1.75} className="size-5" />
      )}
    </span>
  );
}

function TagNameCell({
  tag,
  onClaim,
}: {
  tag: DashboardTagRow;
  onClaim: () => void;
}) {
  if (tag.status === "unclaimed" || !tag.item) {
    return (
      <button
        type="button"
        onClick={onClaim}
        className="inline-flex min-h-11 items-center gap-2 text-left text-h4 text-primary hover:underline"
      >
        Claim this tag
      </button>
    );
  }
  return (
    <Link
      href={`/dashboard/items/${tag.item.id}`}
      className="inline-flex min-h-11 items-center text-h4 hover:text-primary hover:underline"
    >
      {tag.item.name}
    </Link>
  );
}
