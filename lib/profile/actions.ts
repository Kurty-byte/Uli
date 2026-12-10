"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSiteUrl } from "@/lib/site-url";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { parseDisplayName, parseEmail } from "./parse";

export type ActionState = { ok: boolean; message: string } | null;

type AuthResult =
  | {
      ok: true;
      supabase: Awaited<ReturnType<typeof createClient>>;
      userId: string;
      userEmail: string;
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

  return { ok: true, supabase, userId: user.id, userEmail: user.email ?? "" };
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

/**
 * Request a double-confirmed email change via Supabase Auth.
 */
export async function changeEmail(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const formatCheck = parseEmail(formData.get("email"));
  if (!formatCheck.ok) {
    return { ok: false, message: formatCheck.error };
  }

  const auth = await getAuthenticatedClient();
  if (!auth.ok) {
    return auth.state;
  }

  const parsed = parseEmail(formatCheck.value, auth.userEmail);
  if (!parsed.ok) {
    return { ok: false, message: parsed.error };
  }

  const siteUrl = getSiteUrl();
  const { error } = await auth.supabase.auth.updateUser(
    { email: parsed.value },
    { emailRedirectTo: `${siteUrl}/auth/confirm?next=/dashboard/settings` },
  );

  if (error) {
    return {
      ok: false,
      message: "Couldn't send the confirmation. Try again.",
    };
  }

  return {
    ok: true,
    message:
      "Check both your old and new inbox. The change happens after you confirm both.",
  };
}

/**
 * Permanently delete the current user's storage objects and auth account.
 */
export async function deleteAccount(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (String(formData.get("confirm") ?? "").trim() !== "DELETE") {
    return { ok: false, message: "Type DELETE to confirm." };
  }

  const auth = await getAuthenticatedClient();
  if (!auth.ok) {
    return auth.state;
  }

  const admin = createAdminClient();
  const { data: userTags } = await admin
    .from("tags")
    .select("id")
    .eq("owner_id", auth.userId);
  const tagIds = (userTags ?? []).map((t) => t.id);

  if (tagIds.length > 0) {
    const { data: convs } = await admin
      .from("conversations")
      .select("id")
      .in("tag_id", tagIds);

    for (const conv of convs ?? []) {
      const { data: msgFiles, error: msgListErr } = await admin.storage
        .from("message-photos")
        .list(conv.id);

      if (msgListErr) {
        console.error(
          "deleteAccount storage.list (message-photos) failed:",
          msgListErr,
        );
        return {
          ok: false,
          message:
            "We couldn't delete your files. Nothing was removed. Try again.",
        };
      }

      if (msgFiles && msgFiles.length > 0) {
        const msgPaths = msgFiles.map((f) => `${conv.id}/${f.name}`);
        const { error: msgRemoveErr } = await admin.storage
          .from("message-photos")
          .remove(msgPaths);

        if (msgRemoveErr) {
          console.error(
            "deleteAccount storage.remove (message-photos) failed:",
            msgRemoveErr,
          );
          return {
            ok: false,
            message:
              "We couldn't delete your files. Nothing was removed. Try again.",
          };
        }
      }
    }
  }

  for (const bucket of ["avatars", "item-photos"] as const) {
    const { data: files, error: listError } = await admin.storage
      .from(bucket)
      .list(auth.userId);

    if (listError) {
      console.error(`deleteAccount storage.list (${bucket}) failed:`, listError);
      return {
        ok: false,
        message: "We couldn't delete your files. Nothing was removed. Try again.",
      };
    }

    if (files && files.length > 0) {
      const paths = files.map((file) => `${auth.userId}/${file.name}`);
      const { error: removeError } = await admin.storage
        .from(bucket)
        .remove(paths);

      if (removeError) {
        console.error(
          `deleteAccount storage.remove (${bucket}) failed:`,
          removeError,
        );
        return {
          ok: false,
          message:
            "We couldn't delete your files. Nothing was removed. Try again.",
        };
      }
    }
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(auth.userId);
  if (deleteError) {
    console.error("deleteAccount auth.admin.deleteUser failed:", deleteError);
    return {
      ok: false,
      message: "We couldn't delete your account. Try again.",
    };
  }

  try {
    await auth.supabase.auth.signOut({ scope: "local" });
  } catch (err) {
    console.error("deleteAccount signOut failed:", err);
  }

  revalidatePath("/dashboard", "layout");
  redirect("/?deleted=1");
}
