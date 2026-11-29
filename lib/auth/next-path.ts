import { HOME_PATH, isPublicPath } from "@/config/auth";

const BASE = "http://internal.invalid";

/** Sign-in, password help, invite and sign-out pages, however they're cased or slashed. */
function isAuthPage(pathname: string): boolean {
  const path = pathname.toLowerCase().replace(/\/+$/, "");
  return isPublicPath(path) || isPublicPath(`${path}/`);
}

/**
 * Where to go after signing in: a path on this site that isn't an auth page, else the home page (no open redirects).
 * Browsers drop tabs and newlines and read "\" as "/", so "/\t/evil.com" or "/\evil.com" would become "//evil.com".
 */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || /[\p{Cc}\\]/u.test(next)) return HOME_PATH;
  let url: URL;
  try {
    url = new URL(next, BASE);
  } catch {
    return HOME_PATH;
  }
  // Encoded slashes stay literal here but could be decoded into "//host" further along.
  if (url.origin !== BASE || /%2f|%5c/i.test(url.pathname) || isAuthPage(url.pathname)) return HOME_PATH;
  return `${url.pathname}${url.search}${url.hash}`;
}
