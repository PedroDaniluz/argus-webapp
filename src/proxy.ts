import { NextResponse, type NextRequest } from "next/server";

import {
  isAccessExpiring,
  openSession,
  sealSession,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/session";

/**
 * Route guard and silent token renewal.
 *
 * Next 16 renamed `middleware.ts` to `proxy.ts`; the behaviour is the same.
 */
const PUBLIC_PATHS = ["/login", "/api/auth/login"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((path) => pathname.startsWith(path));

  const session = await openSession(request.cookies.get(SESSION_COOKIE)?.value);

  if (!session) {
    if (isPublic) return NextResponse.next();
    return redirectToLogin(request);
  }

  // Already signed in and staring at the login form: send them home.
  if (pathname === "/login") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!isAccessExpiring(session)) {
    return NextResponse.next();
  }

  // Access token is about to lapse. Trade the refresh token for a new pair so
  // the request behind this one does not bounce off a 401.
  try {
    const refreshed = await fetch(`${process.env.API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: session.refreshToken }),
      cache: "no-store",
    });
    if (!refreshed.ok) {
      return clearAndRedirect(request);
    }
    const tokens = await refreshed.json();
    const response = NextResponse.next();
    response.cookies.set(
      SESSION_COOKIE,
      await sealSession({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        accessExpiresAt: Date.now() + tokens.expiresIn * 1000,
      }),
      sessionCookieOptions,
    );
    return response;
  } catch {
    return clearAndRedirect(request);
  }
}

function redirectToLogin(request: NextRequest) {
  const url = new URL("/login", request.url);
  const target = request.nextUrl.pathname + request.nextUrl.search;
  if (target !== "/") url.searchParams.set("next", target);
  return NextResponse.redirect(url);
}

function clearAndRedirect(request: NextRequest) {
  const response = redirectToLogin(request);
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return response;
}

export const config = {
  // Everything except static assets and the Next internals.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|webp)$).*)"],
};
