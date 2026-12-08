"use server";

import { redirect } from "next/navigation";
import { withAuthToastParam } from "@/lib/auth/new-account";
import { safeNext } from "@/lib/safe-next";
import { getSiteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";

export async function sendSignInEmail(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const next = safeNext(formData.get("next"));

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect(`/sign-in?error=email&next=${encodeURIComponent(next)}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${getSiteUrl()}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) {
    console.error("sendSignInEmail failed:", error);
    redirect(`/sign-in?error=send&next=${encodeURIComponent(next)}`);
  }

  redirect(
    `/check-email?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}&sent=1`,
  );
}

export async function verifyCode(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const token = String(formData.get("token") ?? "").replace(/\s+/g, "");
  const next = safeNext(formData.get("next"));

  if (!email || !/^\d{6}$/.test(token)) {
    redirect(
      `/check-email?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}&error=code`,
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "email",
  });

  if (error) {
    console.error("verifyCode failed:", error);
    redirect(
      `/check-email?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}&error=code`,
    );
  }

  redirect(withAuthToastParam(next, data.user));
}

export async function signInWithGoogle(formData: FormData) {
  const next = safeNext(formData.get("next"));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${getSiteUrl()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error || !data?.url) {
    redirect(`/sign-in?error=send&next=${encodeURIComponent(next)}`);
  }

  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/?signed-out=1");
}
