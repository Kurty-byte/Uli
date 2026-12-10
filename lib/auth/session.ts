import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/**
 * Lightweight cached check for whether the current request has a signed-in user.
 * Must be called inside a `<Suspense>` boundary when used on a prerendered page.
 */
export const isSignedIn = cache(async (): Promise<boolean> => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || !URL.canParse(url)) {
    return false;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();
    return !error && Boolean(data?.claims?.sub);
  } catch {
    return false;
  }
});
