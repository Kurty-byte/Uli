"use client";

import type * as React from "react";
import { useFormStatus } from "react-dom";
import { useTopLoading } from "@/lib/top-loader";
import { Button } from "@/components/ui/button";

type SubmitButtonProps = Omit<React.ComponentProps<typeof Button>, "type"> & {
  pendingLabel?: React.ReactNode;
};

/**
 * Form submit button that disables itself during submission, swaps in
 * `pendingLabel` when provided, and activates the global top loading bar.
 */
export function SubmitButton({
  pendingLabel,
  disabled,
  children,
  ...props
}: SubmitButtonProps) {
  const { pending } = useFormStatus();
  useTopLoading(pending);

  return (
    <Button type="submit" disabled={disabled || pending} {...props}>
      {pending && pendingLabel ? pendingLabel : children}
    </Button>
  );
}
