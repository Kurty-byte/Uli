import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/profile/data";
import { getDashboardTags, getOwnerItems } from "@/lib/tags/data";
import { TagsWorkspace } from "@/components/tags/tags-workspace";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Your tags" };

async function TagsContent() {
  const [user, { rows, counts }, ownerItems] = await Promise.all([
    requireUser(),
    getDashboardTags(),
    getOwnerItems(),
  ]);

  return (
    <TagsWorkspace
      userId={user.id}
      tags={rows}
      counts={counts}
      ownerItems={ownerItems}
    />
  );
}

function TagsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-5 w-72" />
        </div>
        <div className="hidden gap-2 lg:flex">
          <Skeleton className="h-11 w-28" />
          <Skeleton className="h-11 w-40" />
          <Skeleton className="h-11 w-44" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Skeleton className="col-span-2 h-24 rounded-xl lg:col-span-1" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2">
          <Skeleton className="h-11 w-20 rounded-full" />
          <Skeleton className="h-11 w-24 rounded-full" />
        </div>
        <Skeleton className="hidden h-11 w-40 rounded-lg md:block" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Skeleton className="h-96 rounded-xl md:h-52" />
        <Skeleton className="h-96 rounded-xl md:h-52" />
        <Skeleton className="hidden h-52 rounded-xl xl:block" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<TagsSkeleton />}>
      <TagsContent />
    </Suspense>
  );
}
