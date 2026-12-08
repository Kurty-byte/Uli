"use client";

import type * as React from "react";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { updateDisplayName, type ActionState } from "@/lib/profile/actions";
import type { Profile } from "@/lib/profile/data";
import { AvatarEditor } from "@/components/profile/avatar-editor";
import { ChangeEmailForm } from "@/components/profile/change-email-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProfileCardProps = {
  profile: Profile;
  avatarSlot?: React.ReactNode;
};

/**
 * Settings card for viewing profile details and editing the display name.
 */
export function ProfileCard({ profile, avatarSlot }: ProfileCardProps) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    updateDisplayName,
    null,
  );
  const [name, setName] = useState(profile.displayName ?? "");
  const [prevDisplayName, setPrevDisplayName] = useState(profile.displayName);
  const [changingEmail, setChangingEmail] = useState(false);
  const changeButtonRef = useRef<HTMLButtonElement>(null);
  const nameId = useId();
  const hintId = useId();
  const errorId = useId();

  if (profile.displayName !== prevDisplayName) {
    setPrevDisplayName(profile.displayName);
    setName(profile.displayName ?? "");
  }

  useEffect(() => {
    if (state?.ok) {
      toast(state.message);
    }
  }, [state]);

  const hasError = state !== null && !state.ok;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          How your account looks to you in Uli.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div data-slot="avatar-editor-slot">
          {avatarSlot ?? (
            <AvatarEditor userId={profile.id} avatarUrl={profile.avatarUrl} />
          )}
        </div>

        <form action={formAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor={nameId} className="text-label">
              Name
            </Label>
            <Input
              id={nameId}
              name="displayName"
              type="text"
              autoComplete="name"
              placeholder="Your account"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={hasError || undefined}
              aria-describedby={hasError ? `${hintId} ${errorId}` : hintId}
            />
            <p id={hintId} className="text-small text-muted-foreground">
              Only you see this. Finders never do.
            </p>
            {hasError && (
              <p id={errorId} role="alert" className="text-small text-destructive">
                {state.message}
              </p>
            )}
          </div>

          <Button type="submit" disabled={pending} className="w-fit">
            {pending ? "Saving..." : "Save name"}
          </Button>
        </form>

        <div className="flex flex-col gap-2 border-t pt-4">
          <span className="text-label">Email</span>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-base text-foreground break-all">
              {profile.email}
            </p>
            {!changingEmail && (
              <Button
                ref={changeButtonRef}
                type="button"
                variant="link"
                aria-expanded={false}
                onClick={() => setChangingEmail(true)}
                className="min-h-11 min-w-11 text-small font-medium"
              >
                Change
              </Button>
            )}
          </div>
          {changingEmail && (
            <ChangeEmailForm
              onCancel={() => {
                setChangingEmail(false);
                requestAnimationFrame(() => changeButtonRef.current?.focus());
              }}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
