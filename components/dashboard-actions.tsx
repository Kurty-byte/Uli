"use client";

import { useId, useOptimistic, useTransition } from "react";
import type * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { toggleLostMode } from "@/lib/tags/actions";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export function LostModeSwitch({
  itemId,
  itemName,
  defaultOn,
}: {
  itemId: string;
  itemName: string;
  defaultOn: boolean;
}) {
  const router = useRouter();
  const [optimisticOn, setOptimisticOn] = useOptimistic(defaultOn);
  const [isPending, startTransition] = useTransition();
  const id = useId();

  function handleChange(next: boolean) {
    startTransition(async () => {
      setOptimisticOn(next);
      const res = await toggleLostMode(itemId, next);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }

      const notify = next ? toast.warning : toast.success;
      const returnedNote =
        !next && res.returnedCount && res.returnedCount > 0
          ? res.returnedCount === 1
            ? "Open chat was marked as returned."
            : `${res.returnedCount} open chats were marked as returned.`
          : undefined;
      notify(
        next
          ? `${itemName} is in lost mode.`
          : `Lost mode is off for ${itemName}.`,
        {
          description: next
            ? "Finders now see a “reported lost” banner."
            : returnedNote,
        },
      );
      router.refresh();
    });
  }

  return (
    <div className="flex min-h-11 items-center gap-3">
      <Switch
        id={id}
        checked={optimisticOn}
        disabled={isPending}
        onCheckedChange={handleChange}
      />
      <label htmlFor={id} className="text-label whitespace-nowrap">
        Lost mode
      </label>
    </div>
  );
}

export function ToastButton({
  message,
  ...props
}: React.ComponentProps<typeof Button> & { message: string }) {
  return <Button {...props} onClick={() => toast.info(message)} />;
}

export function SettingSwitch({
  label,
  hint,
  defaultOn,
}: {
  label: string;
  hint: string;
  defaultOn: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="flex flex-col gap-0.5">
        <label htmlFor={id} className="text-label">
          {label}
        </label>
        <p className="text-small text-muted-foreground">{hint}</p>
      </div>
      <Switch
        id={id}
        defaultChecked={defaultOn}
        onCheckedChange={(v) =>
          (v ? toast.success : toast.info)(`${label} ${v ? "on" : "off"}.`)
        }
      />
    </div>
  );
}
