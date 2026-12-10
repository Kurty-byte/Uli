"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

const TOAST_MESSAGES = [
  { param: "welcome", kind: "success", message: "Welcome to Uli! Your account is ready." },
  { param: "signed-in", kind: "success", message: "Signed in." },
  { param: "sent", kind: "info", message: "Sign-in code sent. Check your email." },
  { param: "signed-out", kind: "info", message: "Signed out." },
  { param: "deleted", kind: "success", message: "Your account has been deleted." },
] as const;

function AuthStatusToastInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const shownKey = useRef<string | null>(null);

  useEffect(() => {
    const match = TOAST_MESSAGES.find((t) => searchParams.get(t.param) === "1");

    if (!match) {
      shownKey.current = null;
      return;
    }

    if (shownKey.current === match.param) return;
    shownKey.current = match.param;

    if (match.kind === "success") {
      toast.success(match.message);
    } else {
      toast.info(match.message);
    }

    const next = new URLSearchParams(searchParams.toString());
    for (const { param } of TOAST_MESSAGES) {
      next.delete(param);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, searchParams, router]);

  return null;
}

/**
 * Shows one-time confirmation toasts for auth transitions (welcome, signed-in,
 * OTP sent, signed-out, and account deleted) and strips the query parameter.
 */
export function AuthStatusToast() {
  return (
    <Suspense fallback={null}>
      <AuthStatusToastInner />
    </Suspense>
  );
}
