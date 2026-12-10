"use client";

import { Suspense, useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  getTopLoaderServerSnapshot,
  getTopLoaderSnapshot,
  startTopLoader,
  stopTopLoader,
  subscribeTopLoader,
} from "@/lib/top-loader";

function RouteNavigationTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const navActive = useRef(false);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const search = searchParams.toString();

  useEffect(() => {
    clearTimeout(safetyTimerRef.current);
    if (navActive.current) {
      navActive.current = false;
      stopTopLoader();
    }
  }, [pathname, search]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }

      if (!navActive.current) {
        navActive.current = true;
        startTopLoader();
        clearTimeout(safetyTimerRef.current);
        safetyTimerRef.current = setTimeout(() => {
          if (navActive.current) {
            navActive.current = false;
            stopTopLoader();
          }
        }, 10_000);
      }
    }

    function handlePageShow(e: PageTransitionEvent) {
      if (e.persisted && navActive.current) {
        clearTimeout(safetyTimerRef.current);
        navActive.current = false;
        stopTopLoader();
      }
    }

    document.addEventListener("click", handleClick, true);
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("pageshow", handlePageShow);
      clearTimeout(safetyTimerRef.current);
      if (navActive.current) {
        navActive.current = false;
        stopTopLoader();
      }
    };
  }, []);

  return null;
}

/**
 * Fixed top-of-page indeterminate progress bar driven by `useTopLoading`
 * and internal route navigations.
 */
export function TopProgressBar() {
  const loading = useSyncExternalStore(
    subscribeTopLoader,
    getTopLoaderSnapshot,
    getTopLoaderServerSnapshot,
  );

  return (
    <>
      <Suspense fallback={null}>
        <RouteNavigationTracker />
      </Suspense>
      {loading && (
        <div
          role="progressbar"
          aria-label="Loading"
          aria-valuetext="Loading"
          className="pointer-events-none fixed inset-x-0 top-0 z-100 h-[3px] overflow-hidden bg-primary/15"
        >
          <div className="h-full w-2/5 rounded-full bg-primary animate-[top-loader_1.1s_ease-in-out_infinite]" />
        </div>
      )}
    </>
  );
}
