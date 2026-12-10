"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Settings, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Tags", icon: Tag },
  { href: "/dashboard/messages", label: "Messages", icon: MessageCircle },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

type IsActive = (href: string) => boolean;
type NavProps = { unread: number };

function isActiveFor(pathname: string): IsActive {
  return (href) =>
    href === "/dashboard"
      ? pathname === href || pathname.startsWith("/dashboard/items")
      : pathname.startsWith(href);
}

// usePathname is request data under cacheComponents, so the prerendered shell shows no active item.
function withPathname(Nav: (p: NavProps & { isActive: IsActive }) => React.ReactNode) {
  function WithPath(props: NavProps) {
    return <Nav {...props} isActive={isActiveFor(usePathname())} />;
  }
  return function NavWithSuspense(props: NavProps) {
    return (
      <Suspense fallback={<Nav {...props} isActive={() => false} />}>
        <WithPath {...props} />
      </Suspense>
    );
  };
}

export const SidebarNav = withPathname(function SidebarLinks({ unread, isActive }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(href) ? "page" : undefined}
          className={cn(
            "relative flex min-h-11 items-center gap-3 rounded-md px-3 text-label transition-colors duration-150",
            isActive(href)
              ? "bg-accent font-semibold text-accent-foreground before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-r-full before:bg-primary"
              : "text-muted-foreground hover:bg-surface-warm hover:text-foreground"
          )}
        >
          <Icon aria-hidden="true" strokeWidth={1.75} className="size-5" />
          {label}
          {href === "/dashboard/messages" && unread > 0 && <UnreadCount n={unread} className="ml-auto" />}
        </Link>
      ))}
    </nav>
  );
});

export const BottomNav = withPathname(function BottomLinks({ unread, isActive }) {
  const activeIndex = NAV.findIndex(({ href }) => isActive(href));

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-[2px] lg:hidden"
    >
      <div className="relative mx-auto max-w-md">
        {activeIndex >= 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 flex w-1/3 justify-center transition-transform duration-200 ease-out motion-reduce:transition-none"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          >
            <span className="h-[3px] w-12 rounded-b-full bg-primary" />
          </div>
        )}
        <ul className="grid grid-cols-3">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-16 flex-col items-center justify-center gap-1 text-caption transition-colors duration-150",
                    active ? "font-semibold text-primary" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon aria-hidden="true" strokeWidth={active ? 2.25 : 1.75} className="size-6" />
                  {label}
                  {href === "/dashboard/messages" && unread > 0 && (
                    <UnreadCount n={unread} className="absolute top-2 left-1/2 ml-2" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
});

function UnreadCount({ n, className }: { n: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-caption text-primary-foreground tabular-nums",
        className
      )}
    >
      {n}
      <span className="sr-only"> unread</span>
    </span>
  );
}
