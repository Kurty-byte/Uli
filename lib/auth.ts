"use server";

// shortcut: demo session is a bare cookie with no signature, swap for Supabase Auth before launch.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_COOKIE, safeNext } from "./session";

export async function sendMagicLink(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const next = safeNext(formData.get("next"));
  if (!email.includes("@")) redirect(`/sign-in?error=email&next=${encodeURIComponent(next)}`);
  redirect(`/check-email?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`);
}

export async function signIn(formData: FormData) {
  (await cookies()).set(DEMO_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  (await cookies()).delete(DEMO_COOKIE);
  redirect("/");
}
