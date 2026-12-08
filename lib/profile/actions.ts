"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { parseDisplayName } from "./parse";

export type ActionState = { ok: boolean; message: string } | null;

type AuthResult =
  | {
      ok: true;
      supabase: Awaited<ReturnType<typeof createClient>>;
      userId: string;
    }
  | { ok: false; state: { ok: false; message: string } };

async function getAuthenticatedClient(): Promise<AuthResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      state: { ok: false, message: "Your session ended. Sign in again." },
    };
  }

  return { ok: true, supabase, userId: user.id };
}

/**
 * Update the current user's display name in public.profiles.
 */
export async function updateDisplayName(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseDisplayName(formData.get("displayName"));
  if (!parsed.ok) {
    return { ok: false, message: parsed.error };
  }

  const auth = await getAuthenticatedClient();
  if (!auth.ok) {
    return auth.state;
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update({ display_name: parsed.value })
    .eq("id", auth.userId);

  if (error) {
    return { ok: false, message: "Couldn't save your name. Try again." };
  }

  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Name saved." };
}

/**
 * Record the current user's avatar path in public.profiles after client upload.
 */
export async function setAvatar(): Promise<ActionState> {
  const auth = await getAuthenticatedClient();
  if (!auth.ok) {
    return auth.state;
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update({ avatar_path: `${auth.userId}/avatar.webp` })
    .eq("id", auth.userId);

  if (error) {
    return { ok: false, message: "Couldn't save your photo. Try again." };
  }

  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Photo saved." };
}

/**
 * Remove the current user's avatar from Storage and clear avatar_path.
 */
export async function removeAvatar(): Promise<ActionState> {
  const auth = await getAuthenticatedClient();
  if (!auth.ok) {
    return auth.state;
  }

  const { error: storageError } = await auth.supabase.storage
    .from("avatars")
    .remove([`${auth.userId}/avatar.webp`]);

  if (storageError) {
    return { ok: false, message: "Couldn't remove your photo. Try again." };
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update({ avatar_path: null })
    .eq("id", auth.userId);

  if (error) {
    return { ok: false, message: "Couldn't remove your photo. Try again." };
  }

  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Photo removed." };
}
