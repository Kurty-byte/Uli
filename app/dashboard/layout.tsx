import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { signOut } from "@/lib/auth/actions";
import { conversations, tags, FREE_TAG_LIMIT } from "@/lib/demo-data";
import { Logo } from "@/components/logo";
import { BottomNav, SidebarNav } from "@/components/dashboard-nav";
import { UserChip } from "@/components/profile/user-chip";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const unread = conversations.filter((c) => c.unread).length;
  const active = tags.filter((t) => t.status === "active").length;

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[256px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-8 border-r bg-card p-4 lg:flex">
        <Logo href="/dashboard" className="px-2" />
        <SidebarNav unread={unread} />
        <div className="mt-auto flex flex-col gap-4">
          <div className="flex flex-col gap-2 rounded-md border bg-background p-4">
            <p className="text-small font-medium">Free plan</p>
            <Progress value={(active / FREE_TAG_LIMIT) * 100} aria-label="Active tags used" />
            <p className="text-small text-muted-foreground tabular-nums">
              {active} of {FREE_TAG_LIMIT} active tags
            </p>
          </div>
          <Suspense fallback={null}>
            <UserChip />
          </Suspense>
          <form action={signOut}>
            <Button type="submit" variant="ghost" className="w-full justify-start text-muted-foreground">
              <LogOut aria-hidden="true" strokeWidth={1.75} />
              Sign out
            </Button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-card px-4 sm:px-6 lg:hidden">
          <Logo href="/dashboard" />
          <Suspense fallback={null}>
            <UserChip className="max-w-[180px]" />
          </Suspense>
        </header>
        <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>

      <BottomNav unread={unread} />
    </div>
  );
}
