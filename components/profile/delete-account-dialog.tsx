"use client";

import { useActionState, useId, useState, useSyncExternalStore } from "react";
import { AlertCircle, Trash2 } from "lucide-react";
import { deleteAccount, type ActionState } from "@/lib/profile/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DESKTOP_QUERY = "(min-width: 768px)";
const DESCRIPTION =
  "Your tags stop working, and your items, chats and photos are deleted. This can't be undone.";

function subscribeDesktop(onStoreChange: () => void) {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener("change", onStoreChange);
  return () => mql.removeEventListener("change", onStoreChange);
}

function getDesktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getServerSnapshot() {
  return true;
}

/**
 * Responsive confirmation dialog (Dialog on desktop, Drawer on mobile)
 * for permanent account deletion.
 */
export function DeleteAccountDialog() {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getServerSnapshot,
  );
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    deleteAccount,
    null,
  );
  const confirmId = useId();
  const errorId = useId();

  const hasError = state !== null && !state.ok;
  const canSubmit = confirm.trim() === "DELETE" && !pending;

  function handleOpenChange(nextOpen: boolean) {
    if (pending && !nextOpen) return;
    setOpen(nextOpen);
    if (!nextOpen) {
      setConfirm("");
    }
  }

  const trigger = (
    <Button type="button" variant="destructive">
      <Trash2 aria-hidden="true" strokeWidth={1.75} />
      Delete my account
    </Button>
  );

  const confirmField = (
    <div className="flex flex-col gap-2">
      <Label htmlFor={confirmId} className="text-label">
        Type DELETE to confirm
      </Label>
      <Input
        id={confirmId}
        name="confirm"
        type="text"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? errorId : undefined}
      />
      {hasError && (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 text-small text-destructive"
        >
          <AlertCircle
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-4 shrink-0"
          />
          {state.message}
        </p>
      )}
    </div>
  );

  const cancelButton = (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      onClick={() => handleOpenChange(false)}
    >
      Cancel
    </Button>
  );

  const submitButton = (
    <Button type="submit" variant="destructive" disabled={!canSubmit}>
      {pending ? "Deleting…" : "Delete my account"}
    </Button>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent className="rounded-2xl sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Delete your account?</DialogTitle>
            <DialogDescription>{DESCRIPTION}</DialogDescription>
          </DialogHeader>
          <form action={formAction} className="flex flex-col gap-4">
            {confirmField}
            <DialogFooter className="rounded-b-2xl">
              {cancelButton}
              {submitButton}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>Delete your account?</DrawerTitle>
          <DrawerDescription>{DESCRIPTION}</DrawerDescription>
        </DrawerHeader>
        <form action={formAction} className="flex flex-col">
          <div className="px-4 pb-2">{confirmField}</div>
          <DrawerFooter>
            {submitButton}
            {cancelButton}
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
