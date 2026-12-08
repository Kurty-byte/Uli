"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { AlertCircle, MailCheck } from "lucide-react";
import { changeEmail, type ActionState } from "@/lib/profile/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ChangeEmailFormProps = {
  onCancel: () => void;
};

/**
 * Inline form for requesting a double-confirmed email address change.
 */
export function ChangeEmailForm({ onCancel }: ChangeEmailFormProps) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    changeEmail,
    null,
  );
  const [email, setEmail] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const emailId = useId();
  const hintId = useId();
  const errorId = useId();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  if (state?.ok) {
    return (
      <div className="flex flex-col gap-3 pt-2">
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
        <Button type="button" variant="ghost" onClick={onCancel} className="w-fit">
          Done
        </Button>
      </div>
    );
  }

  const hasError = state !== null && !state.ok;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 pt-2">
      <div className="flex flex-col gap-2">
        <Label htmlFor={emailId} className="text-label">
          New email
        </Label>
        <Input
          ref={inputRef}
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? `${hintId} ${errorId}` : hintId}
        />
        <p id={hintId} className="text-small text-muted-foreground">
          We&apos;ll send a link to both your old and new email.
        </p>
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

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send confirmation"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={pending}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
