"use client";

import type * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Camera, Gift, Trash2 } from "lucide-react";
import { checkItemPhotoFile } from "@/lib/items/photo";
import { uploadItemPhoto } from "@/lib/items/upload";
import { MAX_ACTIVE_TAGS } from "@/lib/limits";
import { claimTag } from "@/lib/tags/actions";
import type { OwnerItemOption } from "@/lib/tags/types";
import { useTopLoading } from "@/lib/top-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

type ClaimFormProps = {
  userId: string;
  code: string;
  ownerItems: OwnerItemOption[];
  activeCount: number;
};

export function ClaimForm({
  userId,
  code,
  ownerItems,
  activeCount,
}: ClaimFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"new" | "existing">("new");
  const [selectedItemId, setSelectedItemId] = useState<string>(
    ownerItems[0]?.id ?? "",
  );
  const [step, setStep] = useState<3 | 4>(3);
  const [name, setName] = useState("");
  const [ownerMessage, setOwnerMessage] = useState("");
  const [rewardNote, setRewardNote] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useTopLoading(busy);

  const atLimit = activeCount >= MAX_ACTIVE_TAGS;

  function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = checkItemPhotoFile(file);
    if (err) {
      toast.error(err);
      e.target.value = "";
      return;
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function clearPhoto() {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview(null);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (atLimit) {
      toast.error(
        `All ${MAX_ACTIVE_TAGS} active tag slots are in use. Disable an unused tag first.`,
      );
      return;
    }

    if (mode === "new" && step === 3) {
      setStep(4);
      return;
    }

    setBusy(true);
    try {
      let res;
      if (mode === "existing") {
        res = await claimTag(code, {
          mode: "existing",
          itemId: selectedItemId,
        });
      } else {
        const photoPath = photoFile
          ? await uploadItemPhoto(userId, photoFile)
          : null;
        res = await claimTag(code, {
          mode: "new",
          name,
          ownerMessage,
          rewardNote,
          photoPath,
        });
      }

      if (!res.ok) {
        toast.error(res.message);
        return;
      }

      toast.success(res.message);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Couldn't claim this tag.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      {atLimit && (
        <p className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-small text-destructive">
          All {MAX_ACTIVE_TAGS} active tag slots are in use. Disable an unused
          tag on your dashboard before claiming this one.
        </p>
      )}

      {ownerItems.length > 0 && (
        <Tabs
          value={mode}
          onValueChange={(v) => setMode(v as "new" | "existing")}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="new" className="min-h-10">
              New item
            </TabsTrigger>
            <TabsTrigger value="existing" className="min-h-10">
              Existing item
            </TabsTrigger>
          </TabsList>

          <TabsContent value="existing" className="mt-4 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <h1 className="text-h1">Link to an existing item</h1>
              <p className="text-muted-foreground">
                Attach tag <span className="font-mono">{code}</span> as an extra
                sticker on one of your items.
              </p>
            </div>
            <ul className="max-h-72 divide-y overflow-y-auto rounded-md border">
              {ownerItems.map((item) => (
                <li key={item.id}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 hover:bg-muted/40">
                    <input
                      type="radio"
                      name="existingItemId"
                      value={item.id}
                      checked={selectedItemId === item.id}
                      onChange={() => setSelectedItemId(item.id)}
                      className="size-4 accent-primary"
                    />
                    <span className="text-small font-medium">{item.name}</span>
                  </label>
                </li>
              ))}
            </ul>
            <Button
              type="submit"
              className="min-h-11 w-full"
              disabled={busy || atLimit || !selectedItemId}
            >
              {busy ? "Linking…" : "Link tag"}
            </Button>
          </TabsContent>
        </Tabs>
      )}

      {mode === "new" && (
        <>
          <div className="flex flex-col gap-2">
            <p className="text-small font-medium text-muted-foreground">
              Step {step} of 4
            </p>
            <Progress value={step * 25} aria-label={`Step ${step} of 4`} />
          </div>

          <div hidden={step !== 3} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h1 className="text-h1">What is this tag for?</h1>
              <p className="text-muted-foreground">
                Finders see this name, so make it easy to recognize.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="name" className="text-label">
                Item name
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={mode === "new" && step === 3}
                maxLength={80}
                placeholder="Black Jansport backpack"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="claim-photo" className="text-label">
                Photo (optional)
              </Label>
              <input
                id="claim-photo"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handlePhotoSelect}
              />
              {photoPreview ? (
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoPreview}
                    alt="Item photo preview"
                    className="size-16 rounded-md border object-cover"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    className="min-h-11 text-destructive hover:text-destructive"
                    onClick={clearPhoto}
                  >
                    <Trash2 aria-hidden="true" strokeWidth={1.75} />
                    Remove
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  className="min-h-11 w-fit"
                  onClick={() =>
                    document.getElementById("claim-photo")?.click()
                  }
                >
                  <Camera aria-hidden="true" strokeWidth={1.75} />
                  Add a photo
                </Button>
              )}
              <p className="text-small text-muted-foreground">
                We remove location data from every photo.
              </p>
            </div>
            <Button
              type="submit"
              className="min-h-11 w-full"
              disabled={atLimit}
            >
              Next
            </Button>
          </div>

          <div hidden={step !== 4} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h1 className="text-h1">Add a note for the finder</h1>
              <p className="text-muted-foreground">
                Both are optional. Don’t add your name or number.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="ownerMessage" className="text-label">
                Message to the finder
              </Label>
              <Textarea
                id="ownerMessage"
                value={ownerMessage}
                onChange={(e) => setOwnerMessage(e.target.value)}
                maxLength={280}
                placeholder="My school ID is inside. Thank you!"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label
                htmlFor="rewardNote"
                className="flex items-center gap-2 text-label"
              >
                <Gift
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-5 text-reward-foreground"
                />
                Reward note
              </Label>
              <Input
                id="rewardNote"
                value={rewardNote}
                onChange={(e) => setRewardNote(e.target.value)}
                maxLength={60}
                placeholder="₱300"
              />
            </div>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Button
                type="button"
                variant="ghost"
                className="min-h-11"
                onClick={() => setStep(3)}
              >
                <ArrowLeft aria-hidden="true" strokeWidth={1.75} />
                Back
              </Button>
              <Button
                type="submit"
                className="min-h-11 flex-1"
                disabled={busy || atLimit}
              >
                {busy ? "Finishing…" : "Finish"}
              </Button>
            </div>
          </div>
        </>
      )}
    </form>
  );
}
