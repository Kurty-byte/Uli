"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRightLeft,
  CircleCheck,
  CircleSlash,
  Download,
  ExternalLink,
  Eye,
  FileText,
  MoreVertical,
  Pencil,
  ScanLine,
  Trash2,
} from "lucide-react";
import { MAX_ACTIVE_TAGS } from "@/lib/limits";
import { discardUnclaimedTag, setTagStatus } from "@/lib/tags/actions";
import type { DashboardTagRow, OwnerItemOption } from "@/lib/tags/types";
import { EditItemDialog } from "@/components/item-form-dialog";
import { ClaimTagDialog } from "@/components/tags/claim-tag-dialog";
import { DeleteItemDialog } from "@/components/tags/delete-item-dialog";
import { TagStickerModal } from "@/components/tags/qr-sticker-preview";
import { ReassignTagDialog } from "@/components/tags/reassign-tag-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type TagRowMenuProps = {
  userId: string;
  tag: DashboardTagRow;
  ownerItems: OwnerItemOption[];
  activeCount: number;
};

export function TagRowMenu({
  userId,
  tag,
  ownerItems,
  activeCount,
}: TagRowMenuProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editOpen, setEditOpen] = useState(false);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [deleteItemOpen, setDeleteItemOpen] = useState(false);
  const [stickerOpen, setStickerOpen] = useState(false);

  const atLimit = activeCount >= MAX_ACTIVE_TAGS;
  const label = tag.item?.name ?? `tag ${tag.code}`;

  function handleStatusChange(nextStatus: "active" | "disabled") {
    startTransition(async () => {
      const res = await setTagStatus(tag.id, nextStatus);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success(res.message);
      router.refresh();
    });
  }

  function handleDiscard() {
    startTransition(async () => {
      const res = await discardUnclaimedTag(tag.id);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success(res.message);
      setDiscardOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            className="min-h-11 min-w-11"
            disabled={isPending}
            aria-label={`More actions for ${label}`}
          >
            <MoreVertical aria-hidden="true" strokeWidth={1.75} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          {tag.status === "unclaimed" ? (
            <>
              <DropdownMenuItem
                className="min-h-11"
                onSelect={() => setClaimOpen(true)}
              >
                <ScanLine aria-hidden="true" strokeWidth={1.75} />
                Claim tag
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="min-h-11">
                <a href={`/api/tags/${tag.id}/sticker?format=png`} download>
                  <Download aria-hidden="true" strokeWidth={1.75} />
                  Download PNG
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="min-h-11"
                onSelect={() => setStickerOpen(true)}
              >
                <FileText aria-hidden="true" strokeWidth={1.75} />
                Download PDF
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                className="min-h-11"
                onSelect={() => setDiscardOpen(true)}
              >
                <Trash2 aria-hidden="true" strokeWidth={1.75} />
                Discard spare tag
              </DropdownMenuItem>
            </>
          ) : (
            <>
              {tag.item && (
                <DropdownMenuItem asChild className="min-h-11">
                  <Link href={`/dashboard/items/${tag.item.id}`}>
                    <Eye aria-hidden="true" strokeWidth={1.75} />
                    View item
                  </Link>
                </DropdownMenuItem>
              )}
              {tag.item && (
                <DropdownMenuItem
                  className="min-h-11"
                  onSelect={() => setEditOpen(true)}
                >
                  <Pencil aria-hidden="true" strokeWidth={1.75} />
                  Edit item
                </DropdownMenuItem>
              )}
              {tag.status === "active" && (
                <DropdownMenuItem asChild className="min-h-11">
                  <Link href={`/t/${tag.code}`}>
                    <ExternalLink aria-hidden="true" strokeWidth={1.75} />
                    Preview finder page
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem asChild className="min-h-11">
                <a href={`/api/tags/${tag.id}/sticker?format=png`} download>
                  <Download aria-hidden="true" strokeWidth={1.75} />
                  Download PNG
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="min-h-11"
                onSelect={() => setStickerOpen(true)}
              >
                <FileText aria-hidden="true" strokeWidth={1.75} />
                Download PDF
              </DropdownMenuItem>
              <DropdownMenuItem
                className="min-h-11"
                onSelect={() => setReassignOpen(true)}
              >
                <ArrowRightLeft aria-hidden="true" strokeWidth={1.75} />
                Reassign tag
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {tag.status === "active" ? (
                <DropdownMenuItem
                  className="min-h-11"
                  onSelect={() => handleStatusChange("disabled")}
                >
                  <CircleSlash aria-hidden="true" strokeWidth={1.75} />
                  Disable tag
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  className="min-h-11"
                  disabled={atLimit}
                  onSelect={() => handleStatusChange("active")}
                >
                  <CircleCheck aria-hidden="true" strokeWidth={1.75} />
                  {atLimit ? "Re-enable (limit reached)" : "Re-enable tag"}
                </DropdownMenuItem>
              )}
              {tag.item && (
                <DropdownMenuItem
                  variant="destructive"
                  className="min-h-11"
                  onSelect={() => setDeleteItemOpen(true)}
                >
                  <Trash2 aria-hidden="true" strokeWidth={1.75} />
                  Delete item
                </DropdownMenuItem>
              )}
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {tag.item && (
        <EditItemDialog
          userId={userId}
          item={tag.item}
          open={editOpen}
          onOpenChange={setEditOpen}
        />
      )}

      {tag.item && (
        <DeleteItemDialog
          itemId={tag.item.id}
          itemName={tag.item.name}
          open={deleteItemOpen}
          onOpenChange={setDeleteItemOpen}
        />
      )}

      <ReassignTagDialog
        tagId={tag.id}
        tagCode={tag.code}
        currentItemId={tag.itemId}
        ownerItems={ownerItems}
        open={reassignOpen}
        onOpenChange={setReassignOpen}
      />

      <ClaimTagDialog
        userId={userId}
        tagCode={tag.code}
        ownerItems={ownerItems}
        activeCount={activeCount}
        open={claimOpen}
        onOpenChange={setClaimOpen}
      />

      <TagStickerModal
        open={stickerOpen}
        onOpenChange={setStickerOpen}
        tagId={tag.id}
        code={tag.code}
        itemName={tag.item?.name ?? "Spare sticker"}
      />

      <Dialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <DialogContent className="rounded-2xl sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Discard spare tag?</DialogTitle>
            <DialogDescription>
              Tag <span className="font-mono">{tag.code}</span> will stop
              working permanently. Only discard tags you haven&apos;t printed or
              stuck on anything.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setDiscardOpen(false)}
              className="min-h-11"
            >
              Keep tag
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={handleDiscard}
              className="min-h-11"
            >
              {isPending ? "Discarding…" : "Discard tag"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
