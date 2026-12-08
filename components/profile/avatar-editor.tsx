"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { checkAvatarFile, toAvatarWebp } from "@/lib/avatar/image";
import { removeAvatar, setAvatar } from "@/lib/profile/actions";
import { createClient } from "@/lib/supabase/client";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { Button } from "@/components/ui/button";

type AvatarEditorProps = {
  userId: string;
  avatarUrl: string | null;
};

/**
 * Profile photo preview with client-side WebP crop/upload and removal.
 */
export function AvatarEditor({ userId, avatarUrl }: AvatarEditorProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const busy = uploading || removing;

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    const validationError = checkAvatarFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setUploading(true);
    try {
      const blob = await toAvatarWebp(file);
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(`${userId}/avatar.webp`, blob, {
          upsert: true,
          contentType: "image/webp",
        });

      if (uploadError) {
        setError("Couldn't upload your photo. Try again.");
        return;
      }

      const res = await setAvatar();
      if (!res?.ok) {
        setError(res?.message ?? "Couldn't save your photo. Try again.");
        return;
      }

      toast(res.message);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Use a JPG or PNG photo.");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove() {
    setError(null);
    setRemoving(true);
    try {
      const res = await removeAvatar();
      if (!res?.ok) {
        setError(res?.message ?? "Couldn't remove your photo. Try again.");
        return;
      }

      toast(res.message);
      router.refresh();
    } catch {
      setError("Couldn't remove your photo. Try again.");
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
      <ProfileAvatar
        avatarUrl={avatarUrl}
        sizeClass="size-24"
        iconClass="size-8"
      />

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="Choose profile photo"
            onChange={handleFileChange}
            disabled={busy}
          />
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            aria-describedby={error ? errorId : undefined}
            onClick={() => inputRef.current?.click()}
            className="inline-grid place-items-center"
          >
            <span
              aria-hidden={uploading || undefined}
              className={`col-start-1 row-start-1 inline-flex items-center gap-2 ${uploading ? "invisible" : ""}`}
            >
              <Camera aria-hidden="true" strokeWidth={1.75} />
              Change photo
            </span>
            <span
              aria-hidden={!uploading || undefined}
              className={`col-start-1 row-start-1 ${uploading ? "" : "invisible"}`}
            >
              Uploading…
            </span>
          </Button>

          {avatarUrl && (
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={handleRemove}
            >
              Remove
            </Button>
          )}
        </div>

        <p className="text-small text-muted-foreground">
          Only you see this photo. We remove location data.
        </p>

        {error && (
          <p id={errorId} role="alert" className="text-small text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
