"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { parseDisplayName } from "./parse";

export type ActionState = { ok: boolean; message: string } | null;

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

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ display_name: parsed.value })
    .eq("id", user.id);

  if (error) {
    return { ok: false, message: "Couldn't save your name. Try again." };
  }

  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Name saved." };
}
