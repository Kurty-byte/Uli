"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

function AccountDeletedToastInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const shown = useRef(false);

  useEffect(() => {
    if (shown.current || searchParams.get("deleted") !== "1") return;
    shown.current = true;
    toast("Your account has been deleted.");
    router.replace("/", { scroll: false });
  }, [searchParams, router]);

  return null;
}

/**
 * Shows a one-time confirmation toast on `/` after account deletion.
 */
export function AccountDeletedToast() {
  return (
    <Suspense fallback={null}>
      <AccountDeletedToastInner />
    </Suspense>
  );
}
