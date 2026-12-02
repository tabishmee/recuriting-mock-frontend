import { NextResponse, type NextRequest } from "next/server";
import { HOME_PATH, isPublicPath, SESSION_COOKIE } from "@/config/auth";
import { sessionSecret } from "@/lib/auth/secret";
import { verifySessionToken } from "@/lib/auth/session-token";

/**
 * Route guard. Runs before every page and API request and only checks the signed session cookie
 * (no database access, as the Next.js docs advise). The backend confirms the session on each request
 * in getCurrentUser, which sends a rejected one to /signed-out.
 * - No valid session: pages go to /login?next=…, API calls get 401. Sign-in, password help and invite pages stay open.
 * - Signed in and visiting /login: go to the app.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (process.env.DEMO_MODE !== "false") {
    if (pathname === "/login") return NextResponse.redirect(new URL(HOME_PATH, request.url));
    return NextResponse.next();
  }
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token, sessionSecret()) : null;
  const isApi = pathname.startsWith("/api/");

  if (!session) {
    if (isPublicPath(pathname)) return NextResponse.next();
    if (isApi) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/login") return NextResponse.redirect(new URL(HOME_PATH, request.url));
  return NextResponse.next();
}

export const config = {
  // Everything except Next.js internals and static files.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
