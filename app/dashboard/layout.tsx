import { Suspense } from "react";
import { getUnreadConversationCount } from "@/lib/chat/data";
import { MAX_ACTIVE_TAGS } from "@/lib/limits";
import { getActiveTagCount } from "@/lib/tags/data";
import { Logo } from "@/components/logo";
import { BottomNav, SidebarNav } from "@/components/dashboard-nav";
import { MessagesLiveRefresh } from "@/components/messages-live-refresh";
import {
  MobileHeaderSignOut,
  SignOutDialog,
} from "@/components/profile/sign-out-dialog";
import { UserChip } from "@/components/profile/user-chip";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

async function SidebarActiveTagsMeter() {
  const { activeCount } = await getActiveTagCount();
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border bg-surface-warm p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-caption uppercase tracking-[0.06em] text-muted-foreground">
          Active slots
        </p>
        <p className="font-mono text-small font-medium text-foreground tabular-nums">
          {activeCount}/{MAX_ACTIVE_TAGS}
        </p>
      </div>
      <Progress
        value={Math.min(100, (activeCount / MAX_ACTIVE_TAGS) * 100)}
        aria-label="Active tags used"
      />
    </div>
  );
}

function ActiveTagsMeterSkeleton() {
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border bg-surface-warm p-4">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-10" />
      </div>
      <Skeleton className="h-2 w-full" />
    </div>
  );
}

async function SidebarNavLive() {
  const unread = await getUnreadConversationCount();
  return <SidebarNav unread={unread} />;
}

async function BottomNavLive() {
  const unread = await getUnreadConversationCount();
  return <BottomNav unread={unread} />;
}

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[256px_1fr]">
      <MessagesLiveRefresh />
      <aside className="sticky top-0 hidden h-dvh flex-col gap-8 border-r bg-card p-4 lg:flex">
        <Logo href="/dashboard" className="px-2" />
        <Suspense fallback={<SidebarNav unread={0} />}>
          <SidebarNavLive />
        </Suspense>
        <div className="mt-auto flex flex-col gap-4">
          <Suspense fallback={<ActiveTagsMeterSkeleton />}>
            <SidebarActiveTagsMeter />
          </Suspense>
          <Suspense fallback={null}>
            <UserChip />
          </Suspense>
          <SignOutDialog
            triggerVariant="ghost"
            triggerClassName="w-full justify-start text-muted-foreground"
          />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-card/95 px-4 backdrop-blur-[2px] sm:px-6 lg:hidden">
          <Logo href="/dashboard" />
          <MobileHeaderSignOut />
        </header>
        <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>

      <Suspense fallback={<BottomNav unread={0} />}>
        <BottomNavLive />
      </Suspense>
    </div>
  );
}
