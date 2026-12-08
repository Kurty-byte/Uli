import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getTagByCode } from "@/lib/demo-data";
import { Logo } from "@/components/logo";
import { ClaimForm } from "@/components/claim-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Claim a tag" };

export default function ClaimPage({ params }: PageProps<"/claim/[code]">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-6 px-4 pb-8">
      <header className="py-2"><Logo href="/dashboard" /></header>
      <Suspense fallback={<Skeleton className="h-80 w-full" />}>
        <Claim params={params} />
      </Suspense>
    </div>
  );
}

async function Claim({ params }: { params: Promise<{ code: string }> }) {
  const tag = getTagByCode((await params).code);
  if (!tag) notFound();
  // Already claimed: show what the scanner would see.
  if (tag.status !== "unclaimed") redirect(`/t/${tag.code}`);
  return <ClaimForm code={tag.code} />;
}
