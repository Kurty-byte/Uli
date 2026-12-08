"use client";

// shortcut: these controls only change local state and show a toast, wire to the API routes later.
import { useId, useState } from "react";
import type * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CircleSlash, Download, MoreVertical, Pencil, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function DownloadTagsButton({ className }: { className?: string }) {
  return (
    <Button
      className={className}
      onClick={() => toast("Tag sheet PDF is coming soon.", { description: "This demo doesn't generate PDFs yet." })}
    >
      <Download aria-hidden="true" strokeWidth={1.75} />
      Download tags
    </Button>
  );
}

export function LostModeSwitch({ itemName, defaultOn }: { itemName: string; defaultOn: boolean }) {
  const [on, setOn] = useState(defaultOn);
  const id = useId();
  return (
    <div className="flex min-h-11 items-center gap-3">
      <Switch
        id={id}
        checked={on}
        onCheckedChange={(v) => {
          setOn(v);
          toast(v ? `${itemName} is in lost mode.` : `Lost mode is off for ${itemName}.`, {
            description: v ? "Finders now see a “reported lost” banner." : undefined,
          });
        }}
      />
      <label htmlFor={id} className="text-label whitespace-nowrap">Lost mode</label>
    </div>
  );
}

export function TagMenu({ itemId, itemName }: { itemId: string; itemName: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`More actions for ${itemName}`}>
          <MoreVertical aria-hidden="true" strokeWidth={1.75} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        <DropdownMenuItem asChild className="min-h-11">
          <Link href={`/dashboard/items/${itemId}`}>
            <Pencil aria-hidden="true" strokeWidth={1.75} />
            Edit item
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem className="min-h-11" onSelect={() => toast("Reprint is coming soon.")}>
          <Printer aria-hidden="true" strokeWidth={1.75} />
          Reprint tag
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          className="min-h-11"
          onSelect={() => toast(`Tag for ${itemName} disabled (demo).`)}
        >
          <CircleSlash aria-hidden="true" strokeWidth={1.75} />
          Disable tag
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ToastButton({ message, ...props }: React.ComponentProps<typeof Button> & { message: string }) {
  return <Button {...props} onClick={() => toast(message)} />;
}

export function SettingSwitch({ label, hint, defaultOn }: { label: string; hint: string; defaultOn: boolean }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="flex flex-col gap-0.5">
        <label htmlFor={id} className="text-label">{label}</label>
        <p className="text-small text-muted-foreground">{hint}</p>
      </div>
      <Switch id={id} defaultChecked={defaultOn} onCheckedChange={(v) => toast(`${label} ${v ? "on" : "off"}.`)} />
    </div>
  );
}
