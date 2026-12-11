import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
};

/**
 * Return the authenticated user's id and email, or redirect to sign-in.
 */
export const requireUser = cache(async (): Promise<{ id: string; email: string }> => {
  const supabase = await createClient();
  // getClaims verifies the JWT locally (asymmetric keys), saving an Auth round trip per render.
  // Read paths only: mutations keep getUser() so revoked sessions are caught immediately.
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub) {
    redirect("/sign-in?next=/dashboard");
  }

  return {
    id: claims.sub,
    email: claims.email ?? "",
  };
});

/**
 * Load the current user's profile row and a 1-hour signed avatar URL when set.
 * Cached per request so layout and page components share one fetch.
 */
export const getProfile = cache(async (): Promise<Profile> => {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_path")
    .eq("id", user.id)
    .maybeSingle();

  let avatarUrl: string | null = null;
  if (profile?.avatar_path) {
    const { data: signed } = await supabase.storage
      .from("avatars")
      .createSignedUrl(profile.avatar_path, 3600);
    avatarUrl = signed?.signedUrl ?? null;
  }

  return {
    id: user.id,
    email: user.email,
    displayName: profile?.display_name ?? null,
    avatarUrl,
  };
});
