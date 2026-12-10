import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getRequestOrigin } from "@/lib/site-url";
import { updateSession } from "@/lib/supabase/proxy";

function redirectWithCookies(url: URL, source: NextResponse): NextResponse {
  const redirect = NextResponse.redirect(url);
  for (const cookie of source.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }
  return redirect;
}

export async function proxy(request: NextRequest) {
  const { response, userId } = await updateSession(request);
  const { pathname, search } = request.nextUrl;

  const isAuthPage =
    pathname === "/sign-in" ||
    pathname === "/sign-up" ||
    pathname === "/check-email";
  const isProtected =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/claim" ||
    pathname.startsWith("/claim/");

  if (isAuthPage && userId && !request.nextUrl.searchParams.has("error")) {
    return redirectWithCookies(
      new URL("/dashboard", getRequestOrigin(request)),
      response,
    );
  }

  if (isProtected && !userId) {
    const url = new URL("/sign-in", getRequestOrigin(request));
    url.searchParams.set("next", pathname + search);
    return redirectWithCookies(url, response);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
