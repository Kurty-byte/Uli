"use client";

// shortcut: Save only shows a toast, wire to PATCH /api/items/:id later.
import { useState } from "react";
import { toast } from "sonner";
import { Camera, Gift } from "lucide-react";
import type { Item } from "@/lib/demo-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Fields = Pick<Item, "name" | "ownerMessage" | "rewardNote">;

export function ItemFields({ item }: { item?: Fields }) {
  const [message, setMessage] = useState(item?.ownerMessage ?? "");
  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor="name" className="text-label">Item name</Label>
        <Input id="name" name="name" defaultValue={item?.name} required maxLength={80} placeholder="Black Jansport backpack" />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-label">Photo (optional)</span>
        <Button type="button" variant="secondary" className="w-fit" onClick={() => toast("Photo upload is coming soon.")}>
          <Camera aria-hidden="true" strokeWidth={1.75} />
          Add a photo
        </Button>
        <p className="text-small text-muted-foreground">We remove location data from every photo.</p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="ownerMessage" className="text-label">Message to the finder (optional)</Label>
        <Textarea
          id="ownerMessage"
          name="ownerMessage"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={280}
          aria-describedby="ownerMessage-help"
          placeholder="My school ID is inside. Thank you!"
        />
        <p id="ownerMessage-help" className="flex justify-between text-small text-muted-foreground">
          <span>Say why it matters. Don’t add your name or number.</span>
          <span className="tabular-nums">{message.length}/280</span>
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="rewardNote" className="flex items-center gap-2 text-label">
          <Gift aria-hidden="true" strokeWidth={1.75} className="size-5 text-reward-foreground" />
          Reward note (optional)
        </Label>
        <Input id="rewardNote" name="rewardNote" defaultValue={item?.rewardNote ?? ""} placeholder="₱300" maxLength={60} />
      </div>
    </>
  );
}

export function ItemForm({ item }: { item: Item }) {
  const [saving, setSaving] = useState(false);
  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        setSaving(true);
        setTimeout(() => {
          setSaving(false);
          toast.success("Changes saved.");
        }, 600);
      }}
    >
      <ItemFields item={item} />
      <Button type="submit" className="w-full sm:w-fit" disabled={saving}>
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
