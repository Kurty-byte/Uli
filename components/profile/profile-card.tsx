"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { removeAvatar, setAvatar, updateDisplayName, type ActionState } from "@/lib/profile/actions";
import type { Profile } from "@/lib/profile/data";
import { createClient } from "@/lib/supabase/client";
import { useTopLoading } from "@/lib/top-loader";
import { AvatarEditor, type PendingPhoto } from "@/components/profile/avatar-editor";
import { ChangeEmailDialog } from "@/components/profile/change-email-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProfileCardProps = {
  profile: Profile;
};

/**
 * Settings card for profile details. One Save applies the name and any staged photo change.
 */
export function ProfileCard({ profile }: ProfileCardProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  useTopLoading(saving);
  const [nameError, setNameError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<PendingPhoto | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [name, setName] = useState(profile.displayName ?? "");
  const [prevDisplayName, setPrevDisplayName] = useState(profile.displayName);
  const nameId = useId();
  const hintId = useId();
  const errorId = useId();
  const profileFormId = useId();

  if (profile.displayName !== prevDisplayName) {
    setPrevDisplayName(profile.displayName);
    setName(profile.displayName ?? "");
  }

  // Free the preview blob once it is replaced or saved.
  useEffect(() => {
    const url = photo?.kind === "set" ? photo.previewUrl : null;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [photo]);

  const nameChanged = name !== (profile.displayName ?? "");
  const dirty = nameChanged || photo !== null;
  const hasError = nameError !== null;

  async function savePhoto(change: PendingPhoto): Promise<ActionState> {
    if (change.kind === "remove") return removeAvatar();
    const { error } = await createClient()
      .storage.from("avatars")
      .upload(`${profile.id}/avatar.webp`, change.blob, { upsert: true, contentType: "image/webp" });
    if (error) return { ok: false, message: "Couldn't upload your photo. Try again." };
    return setAvatar();
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setNameError(null);
    setPhotoError(null);
    try {
      // Name first: it is the change most likely to fail validation, and it is cheap.
      if (nameChanged) {
        const formData = new FormData();
        formData.set("displayName", name);
        const res = await updateDisplayName(null, formData);
        if (!res?.ok) {
          setNameError(res?.message ?? "Couldn't save your name. Try again.");
          return;
        }
      }
      if (photo) {
        const res = await savePhoto(photo);
        if (!res?.ok) {
          setPhotoError(res?.message ?? "Couldn't save your photo. Try again.");
          if (nameChanged) router.refresh();
          return;
        }
        setPhoto(null);
      }
      toast.success("Profile saved.");
      router.refresh();
    } catch {
      setPhotoError("Couldn't save your changes. Try again.");
    } finally {
      setSaving(false);
    }
  }

  function handleDiscard() {
    setName(profile.displayName ?? "");
    setPhoto(null);
    setNameError(null);
    setPhotoError(null);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          How your account looks to you in Uli.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <form id={profileFormId} onSubmit={handleSave} className="flex flex-col gap-6">
          <AvatarEditor
            avatarUrl={profile.avatarUrl}
            displayName={profile.displayName}
            email={profile.email}
            pending={photo}
            onPendingChange={(next) => {
              setPhotoError(null);
              setPhoto(next);
            }}
            error={photoError}
            disabled={saving}
          />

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
              onChange={(e) => {
                setName(e.target.value);
                setNameError(null);
              }}
              aria-invalid={hasError || undefined}
              aria-describedby={hasError ? `${hintId} ${errorId}` : hintId}
            />
            <p id={hintId} className="text-small text-muted-foreground">
              Only you see this. Finders never do.
            </p>
            {hasError && (
              <p
                id={errorId}
                role="alert"
                className="flex items-center gap-1.5 text-small text-destructive"
              >
                <AlertCircle aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
                <span>{nameError}</span>
              </p>
            )}
          </div>
        </form>

        <div className="flex flex-col gap-2 border-t pt-5">
          <span className="text-label">Email</span>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-base text-foreground break-all">
              {profile.email}
            </p>
            <ChangeEmailDialog />
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex-wrap justify-between gap-3">
        <p className="text-small text-muted-foreground">
          {dirty ? "You have unsaved changes." : "All changes saved."}
        </p>
        <div className="ml-auto flex items-center gap-2">
          {dirty && !saving && (
            <Button type="button" variant="ghost" onClick={handleDiscard}>
              Discard
            </Button>
          )}
          <Button type="submit" form={profileFormId} disabled={saving || !dirty}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
