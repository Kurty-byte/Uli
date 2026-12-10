"use client";

import { useId, useRef, useState } from "react";
import { AlertCircle, Camera, Loader2, Pencil, Trash2 } from "lucide-react";
import { checkAvatarFile, toAvatarWebp } from "@/lib/avatar/image";
import { useTopLoading } from "@/lib/top-loader";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** A photo change waiting for the profile form's Save. */
export type PendingPhoto =
  | { kind: "set"; blob: Blob; previewUrl: string }
  | { kind: "remove" };

type AvatarEditorProps = {
  avatarUrl: string | null;
  displayName?: string | null;
  email?: string;
  pending: PendingPhoto | null;
  onPendingChange: (pending: PendingPhoto | null) => void;
  error: string | null;
  disabled?: boolean;
};

/**
 * Horizontal profile header with an 80px avatar and pencil trigger.
 * Picking or removing a photo only stages the change; the profile form's Save uploads it.
 */
export function AvatarEditor({
  avatarUrl,
  displayName,
  email,
  pending,
  onPendingChange,
  error,
  disabled,
}: AvatarEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const [preparing, setPreparing] = useState(false);
  useTopLoading(preparing);
  const [fileError, setFileError] = useState<string | null>(null);

  const shownUrl = pending?.kind === "set" ? pending.previewUrl : pending?.kind === "remove" ? null : avatarUrl;
  const shownError = fileError ?? error;
  const busy = disabled || preparing;

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setFileError(null);
    const validationError = checkAvatarFile(file);
    if (validationError) {
      setFileError(validationError);
      return;
    }

    setPreparing(true);
    try {
      const blob = await toAvatarWebp(file);
      onPendingChange({ kind: "set", blob, previewUrl: URL.createObjectURL(blob) });
    } catch (err) {
      setFileError(err instanceof Error ? err.message : "Use a JPG or PNG photo.");
    } finally {
      setPreparing(false);
    }
  }

  function handleRemove() {
    setFileError(null);
    // Nothing saved yet: dropping the staged photo is enough.
    onPendingChange(avatarUrl ? { kind: "remove" } : null);
  }

  const badgeClassName =
    "absolute -right-1 -bottom-1 flex size-9 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground after:absolute after:-inset-1 hover:bg-primary-hover disabled:opacity-50";
  const badgeIcon = preparing ? (
    <Loader2 aria-hidden="true" className="size-4 animate-spin" />
  ) : (
    <Pencil aria-hidden="true" strokeWidth={1.75} className="size-4" />
  );

  return (
    <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:gap-5 sm:text-left">
      <div className="relative shrink-0">
        <ProfileAvatar avatarUrl={shownUrl} sizeClass="size-20" iconClass="size-7" />
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handleFileChange}
          disabled={busy}
        />
        {shownUrl ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={busy}
              aria-label="Edit profile photo"
              aria-describedby={shownError ? errorId : undefined}
              // 36px circle; the ::after extends the tap target to 44px.
              className={badgeClassName}
            >
              {badgeIcon}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="min-w-44">
              <DropdownMenuItem onSelect={() => inputRef.current?.click()}>
                <Camera aria-hidden="true" strokeWidth={1.75} />
                Change photo
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={handleRemove}>
                <Trash2 aria-hidden="true" strokeWidth={1.75} />
                Remove photo
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <button
            type="button"
            disabled={busy}
            aria-label="Upload profile photo"
            aria-describedby={shownError ? errorId : undefined}
            onClick={() => inputRef.current?.click()}
            className={badgeClassName}
          >
            {badgeIcon}
          </button>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <p className="truncate text-h4 font-semibold text-foreground">
          {displayName?.trim() || "Your account"}
        </p>
        {email && (
          <p className="truncate text-small text-muted-foreground">{email}</p>
        )}
        <p
          className={
            pending
              ? "text-small font-medium text-primary"
              : "text-small text-muted-foreground"
          }
        >
          {pending
            ? "Unsaved photo change — click Save below."
            : "Only you see this photo. We remove location data."}
        </p>
        {shownError && (
          <p
            id={errorId}
            role="alert"
            className="flex items-center justify-center gap-1.5 text-small text-destructive sm:justify-start"
          >
            <AlertCircle aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
            <span>{shownError}</span>
          </p>
        )}
      </div>
    </div>
  );
}
