import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getActiveTagCount, getOwnerItems } from "@/lib/tags/data";
import { Logo } from "@/components/logo";
import { ClaimForm } from "@/components/claim-form";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Claim a tag" };

export default function ClaimPage({ params }: PageProps<"/claim/[code]">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-6 px-4 pb-8">
      <header className="py-2">
        <Logo href="/dashboard" />
      </header>
      <Suspense fallback={<Skeleton className="h-80 w-full rounded-xl" />}>
        <Claim params={params} />
      </Suspense>
    </div>
  );
}

async function Claim({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/sign-in?next=${encodeURIComponent(`/claim/${code}`)}`);
  }

  const admin = createAdminClient();
  const { data: tag } = await admin
    .from("tags")
    .select("id, code, status, owner_id")
    .eq("code", code)
    .maybeSingle();

  if (!tag) notFound();
  if (tag.status !== "unclaimed") redirect(`/t/${tag.code}`);

  if (tag.owner_id && tag.owner_id !== user.id) {
    return (
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-6 shadow-sm dark:shadow-none">
        <h1 className="font-display text-h2 font-semibold">
          This tag belongs to another account
        </h1>
        <p className="text-muted-foreground">
          Spare stickers can only be claimed by the account that generated them.
        </p>
        <Button asChild className="min-h-11 w-fit">
          <Link href="/dashboard">Go to your tags</Link>
        </Button>
      </div>
    );
  }

  const [{ activeCount }, ownerItems] = await Promise.all([
    getActiveTagCount(),
    getOwnerItems(),
  ]);

  return (
    <ClaimForm
      userId={user.id}
      code={tag.code}
      ownerItems={ownerItems}
      activeCount={activeCount}
    />
  );
}
