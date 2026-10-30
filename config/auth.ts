/**
 * Sign-in configuration.
 *
 * DEFAULT_ADMIN is the first account that exists on a fresh install. Sign in
 * with it, then change the password from the Account page. Before going live,
 * move the password to an environment variable (or create the admin in the
 * database) instead of keeping it in source control.
 */
export const DEFAULT_ADMIN = {
  id: "u-admin",
  name: "System Administrator",
  email: "admin@example.com",
  password: "RES@admin",
} as const;

/** Name of the HTTP-only cookie that carries the signed session. */
export const SESSION_COOKIE = "res_session";

/** How long a sign-in lasts before the user must sign in again (12 hours). */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;

/** Length of the temporary passwords generated for invites and resets. */
export const TEMPORARY_PASSWORD_LENGTH = 12;

/** Failed sign-ins allowed per email inside the lockout window. */
export const MAX_FAILED_SIGN_INS = 5;
export const SIGN_IN_LOCKOUT_MINUTES = 15;

/** Where users land after signing in, and the page that forces a password change. */
export const HOME_PATH = "/overview";
export const ACCOUNT_PATH = "/account";
