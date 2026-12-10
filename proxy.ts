import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DEMO_COOKIE } from "@/lib/session";

// Optimistic check only: protected pages hold no real data yet.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signedIn = request.cookies.has(DEMO_COOKIE);
  const isAuthPage = pathname === "/sign-in" || pathname === "/sign-up" || pathname === "/check-email";

  if (isAuthPage && signedIn) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  if (!isAuthPage && !signedIn) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/claim/:path*", "/sign-in", "/sign-up", "/check-email"],
};
