"use client";

import { useEffect, useId, useState } from "react";
import { toast } from "sonner";
import { Camera, Gift } from "lucide-react";
import type { Item } from "@/lib/demo-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Fields = Pick<Item, "name" | "ownerMessage" | "rewardNote">;

export function ItemFields({
  item,
  onDirtyChange,
}: {
  item?: Fields;
  onDirtyChange?: (dirty: boolean) => void;
}) {
  const [name, setName] = useState(item?.name ?? "");
  const [message, setMessage] = useState(item?.ownerMessage ?? "");
  const [reward, setReward] = useState(item?.rewardNote ?? "");
  const nameId = useId();
  const messageId = useId();
  const helpId = useId();
  const rewardId = useId();

  const dirty =
    name !== (item?.name ?? "") ||
    message !== (item?.ownerMessage ?? "") ||
    reward !== (item?.rewardNote ?? "");

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={nameId} className="text-label">Item name</Label>
        <Input
          id={nameId}
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={80}
          placeholder="Black Jansport backpack"
        />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-label">Photo (optional)</span>
        <Button type="button" variant="secondary" className="w-fit" onClick={() => toast.info("Photo upload is coming soon.")}>
          <Camera aria-hidden="true" strokeWidth={1.75} />
          Add a photo
        </Button>
        <p className="text-small text-muted-foreground">We remove location data from every photo.</p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={messageId} className="text-label">Message to the finder (optional)</Label>
        <Textarea
          id={messageId}
          name="ownerMessage"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={280}
          aria-describedby={helpId}
          placeholder="My school ID is inside. Thank you!"
        />
        <p id={helpId} className="flex justify-between text-small text-muted-foreground">
          <span>Say why it matters. Don’t add your name or number.</span>
          <span className="tabular-nums">{message.length}/280</span>
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={rewardId} className="flex items-center gap-2 text-label">
          <Gift aria-hidden="true" strokeWidth={1.75} className="size-5 text-reward-foreground" />
          Reward note (optional)
        </Label>
        <Input
          id={rewardId}
          name="rewardNote"
          value={reward}
          onChange={(e) => setReward(e.target.value)}
          placeholder="₱300"
          maxLength={60}
        />
      </div>
    </>
  );
}
