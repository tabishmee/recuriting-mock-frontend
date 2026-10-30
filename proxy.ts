import { NextResponse, type NextRequest } from "next/server";
import { ACCOUNT_PATH, HOME_PATH, SESSION_COOKIE } from "@/config/auth";
import { sessionSecret } from "@/lib/auth/secret";
import { verifySessionToken } from "@/lib/auth/session-token";

/**
 * Route guard. Runs before every page and API request and only checks the
 * signed session cookie (no database access, as the Next.js docs advise).
 * - No valid session: pages go to /login?next=…, API calls get 401.
 * - Signed in and visiting /login: go to the app.
 * - Temporary password: every page leads to the Account page until it's changed.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token, sessionSecret()) : null;
  const isLogin = pathname === "/login";
  const isApi = pathname.startsWith("/api/");

  if (!session) {
    if (isLogin) return NextResponse.next();
    if (isApi) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (isLogin) return NextResponse.redirect(new URL(HOME_PATH, request.url));

  if (session.mustChange && !isApi && pathname !== ACCOUNT_PATH) {
    return NextResponse.redirect(new URL(`${ACCOUNT_PATH}?required=1`, request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Everything except Next.js internals and static files.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
