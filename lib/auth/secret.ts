/**
 * Secret used to sign session cookies. Set AUTH_SECRET in every deployed
 * environment (e.g. `openssl rand -base64 32`). The fallback exists only so
 * local development works out of the box; anyone who knows it can forge a
 * session, so production logs a warning when it's used.
 */
const DEVELOPMENT_SECRET = "res-development-only-secret-change-me";

let warned = false;

export function sessionSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production" && !warned) {
    warned = true;
    console.warn("AUTH_SECRET is not set. Sessions are signed with the development secret; set AUTH_SECRET.");
  }
  return DEVELOPMENT_SECRET;
}
