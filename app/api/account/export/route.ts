import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SIGNED_URL_TTL_SECONDS = 86_400;

// shortcut: item/message photo URLs, add when the photos bucket exists
function withPhotoUrl<T extends { photo_path: string | null }>(
  rows: T[],
): Array<T & { photo_url: string | null }> {
  return rows.map((row) => ({ ...row, photo_url: null }));
}

function unauthenticatedResponse() {
  return NextResponse.json(
    { error: "Sign in to export your data." },
    { status: 401, headers: { "Cache-Control": "no-store" } },
  );
}

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key || !URL.canParse(url)) {
    return unauthenticatedResponse();
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return unauthenticatedResponse();
  }

  const [
    profileRes,
    itemsRes,
    tagsRes,
    scansRes,
    conversationsRes,
    messagesRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, avatar_path, created_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("items")
      .select("*")
      .order("created_at", { ascending: true }),
    supabase
      .from("tags")
      .select("*")
      .order("created_at", { ascending: true }),
    supabase
      .from("scans")
      .select("*")
      .order("scanned_at", { ascending: true }),
    supabase
      .from("conversations")
      .select("*")
      .order("created_at", { ascending: true }),
    supabase
      .from("messages")
      .select("*")
      .order("id", { ascending: true }),
  ]);

  const queryError =
    profileRes.error ||
    itemsRes.error ||
    tagsRes.error ||
    scansRes.error ||
    conversationsRes.error ||
    messagesRes.error;

  if (queryError) {
    return NextResponse.json(
      { error: "Couldn't export your data. Try again." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  let avatar: { url: string; expiresAt: string } | null = null;
  if (profileRes.data?.avatar_path) {
    const { data: signed } = await supabase.storage
      .from("avatars")
      .createSignedUrl(profileRes.data.avatar_path, SIGNED_URL_TTL_SECONDS);

    if (signed?.signedUrl) {
      avatar = {
        url: signed.signedUrl,
        expiresAt: new Date(
          Date.now() + SIGNED_URL_TTL_SECONDS * 1000,
        ).toISOString(),
      };
    }
  }

  const exportedAt = new Date().toISOString();
  const payload = {
    exportedAt,
    account: {
      id: user.id,
      email: user.email ?? "",
      displayName: profileRes.data?.display_name ?? null,
      createdAt: profileRes.data?.created_at ?? user.created_at,
    },
    avatar,
    items: withPhotoUrl(itemsRes.data ?? []),
    tags: tagsRes.data ?? [],
    scans: scansRes.data ?? [],
    conversations: conversationsRes.data ?? [],
    messages: withPhotoUrl(messagesRes.data ?? []),
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="uli-export-${exportedAt.slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
