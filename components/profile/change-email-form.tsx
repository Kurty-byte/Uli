"use client";

import { useActionState, useEffect, useId, useState, useSyncExternalStore } from "react";
import { AlertCircle, MailCheck } from "lucide-react";
import { changeEmail, type ActionState } from "@/lib/profile/actions";
import { useTopLoading } from "@/lib/top-loader";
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
import { DiscardConfirmDialog } from "@/components/ui/discard-confirm-dialog";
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
  "We'll send a confirmation link to both your old and new email.";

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

type BodyProps = {
  isDesktop: boolean;
  onClose: () => void;
  onPendingChange: (pending: boolean) => void;
  onDirtyChange: (dirty: boolean) => void;
};

function ChangeEmailFormBody({
  isDesktop,
  onClose,
  onPendingChange,
  onDirtyChange,
}: BodyProps) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    changeEmail,
    null,
  );
  const [email, setEmail] = useState("");
  const emailId = useId();
  const errorId = useId();

  useEffect(() => {
    onPendingChange(pending);
  }, [onPendingChange, pending]);

  const dirty = !state?.ok && email.trim().length > 0;
  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  if (state?.ok) {
    const doneButton = (
      <Button type="button" onClick={onClose}>
        Done
      </Button>
    );

    const status = (
      <p
        role="status"
        className="flex items-start gap-2 rounded-md bg-success p-3 text-small text-success-foreground"
      >
        <MailCheck
          aria-hidden="true"
          strokeWidth={1.75}
          className="mt-0.5 size-4 shrink-0"
        />
        <span>{state.message}</span>
      </p>
    );

    if (isDesktop) {
      return (
        <>
          {status}
          <DialogFooter className="rounded-b-2xl">{doneButton}</DialogFooter>
        </>
      );
    }

    return (
      <>
        <div className="px-4 pb-2">{status}</div>
        <DrawerFooter>{doneButton}</DrawerFooter>
      </>
    );
  }

  const hasError = state !== null && !state.ok;

  const emailField = (
    <div className="flex flex-col gap-2">
      <Label htmlFor={emailId} className="text-label">
        New email
      </Label>
      <Input
        id={emailId}
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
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
      onClick={onClose}
    >
      Cancel
    </Button>
  );

  const submitButton = (
    <Button type="submit" disabled={pending}>
      {pending ? "Sending…" : "Send confirmation"}
    </Button>
  );

  if (isDesktop) {
    return (
      <form action={formAction} noValidate className="flex flex-col gap-4">
        {emailField}
        <DialogFooter className="rounded-b-2xl">
          {cancelButton}
          {submitButton}
        </DialogFooter>
      </form>
    );
  }

  return (
    <form action={formAction} noValidate className="flex flex-col">
      <div className="px-4 pb-2">{emailField}</div>
      <DrawerFooter>
        {submitButton}
        {cancelButton}
      </DrawerFooter>
    </form>
  );
}

/**
 * Responsive confirmation dialog (Dialog on desktop, Drawer on mobile)
 * for requesting a double-confirmed email address change.
 */
export function ChangeEmailDialog() {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getServerSnapshot,
  );
  const [open, setOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  useTopLoading(pending);
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  function forceClose() {
    setConfirmDiscard(false);
    setDirty(false);
    setOpen(false);
    setAttempt((n) => n + 1);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      if (pending) return;
      if (dirty) {
        setConfirmDiscard(true);
        return;
      }
      forceClose();
      return;
    }
    setOpen(true);
  }

  function guardDismiss(e: { preventDefault: () => void }) {
    if (dirty || pending) {
      e.preventDefault();
      if (dirty && !pending) setConfirmDiscard(true);
    }
  }

  const trigger = (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className="min-h-11 min-w-11"
    >
      Change
    </Button>
  );

  const body = (
    <ChangeEmailFormBody
      key={attempt}
      isDesktop={isDesktop}
      onClose={forceClose}
      onPendingChange={setPending}
      onDirtyChange={setDirty}
    />
  );

  return (
    <>
      {isDesktop ? (
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>{trigger}</DialogTrigger>
          <DialogContent
            className="rounded-2xl sm:max-w-[440px]"
            onInteractOutside={guardDismiss}
            onEscapeKeyDown={guardDismiss}
          >
            <DialogHeader>
              <DialogTitle>Change email</DialogTitle>
              <DialogDescription>{DESCRIPTION}</DialogDescription>
            </DialogHeader>
            {body}
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer open={open} onOpenChange={handleOpenChange}>
          <DrawerTrigger asChild>{trigger}</DrawerTrigger>
          <DrawerContent
            onInteractOutside={guardDismiss}
            onEscapeKeyDown={guardDismiss}
          >
            <DrawerHeader className="text-left">
              <DrawerTitle>Change email</DrawerTitle>
              <DrawerDescription>{DESCRIPTION}</DrawerDescription>
            </DrawerHeader>
            {body}
          </DrawerContent>
        </Drawer>
      )}

      <DiscardConfirmDialog
        open={confirmDiscard}
        onKeepEditing={() => setConfirmDiscard(false)}
        onDiscard={forceClose}
      />
    </>
  );
}
