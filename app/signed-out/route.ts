import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, SIGN_OUT_REASONS, type SignOutReason } from "@/config/auth";

// Old browsers don't send Sec-Fetch-Site; anything cross-site is another site trying to sign the person out.
const TRUSTED_SITES = new Set(["same-origin", "same-site", "none"]);

/** Clears the session cookie, then shows the sign-in page with why. getCurrentUser sends rejected sessions here. */
export function GET(request: NextRequest) {
  const site = request.headers.get("sec-fetch-site");
  // A relative Location, so the redirect never depends on the Host header behind a proxy.
  const headers = { "Cache-Control": "no-store" };
  if (site && !TRUSTED_SITES.has(site)) return new NextResponse(null, { status: 303, headers: { ...headers, Location: "/login" } });

  const requested = request.nextUrl.searchParams.get("reason");
  const reason: SignOutReason = SIGN_OUT_REASONS.find((candidate) => candidate === requested) ?? "expired";
  const response = new NextResponse(null, { status: 303, headers: { ...headers, Location: `/login?reason=${reason}` } });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
