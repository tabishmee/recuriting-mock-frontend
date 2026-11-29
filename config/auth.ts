/** Sign-in configuration. People and passwords live in the backend; the first admin is created there on a fresh install. */

/** Name of the HTTP-only cookie that carries the signed session. */
export const SESSION_COOKIE = "res_session";

/** How long a sign-in lasts before the user must sign in again (12 hours). */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;

/** Where users land after signing in, and their own account page. */
export const HOME_PATH = "/overview";
export const ACCOUNT_PATH = "/account";

/** Pages anyone can open without a session (sign-in, password help, invite links). */
export const PUBLIC_PATHS = ["/login", "/forgot-password", "/reset-password/", "/invite/", "/signed-out"] as const;

export const isPublicPath = (pathname: string) =>
  PUBLIC_PATHS.some((path) => (path.endsWith("/") ? pathname.startsWith(path) : pathname === path));

/** Why someone landed on the sign-in page; shown as a notice there. */
export const SIGN_OUT_REASONS = ["signed-out", "revoked", "expired"] as const;
export type SignOutReason = (typeof SIGN_OUT_REASONS)[number];
