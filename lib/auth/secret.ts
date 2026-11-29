/**
 * Secret used to sign session cookies. Set AUTH_SECRET (at least 32 characters, e.g. `openssl rand -base64 32`) in every
 * deployed environment; production refuses to run without one. Development uses a random secret per server process.
 */
export const MIN_SECRET_LENGTH = 32;

// On globalThis: hot reloads keep it, and the proxy (same `next dev` process, separate module graph) sees the same value.
const devStore = globalThis as typeof globalThis & { __resDevAuthSecret?: string };

function developmentSecret(): string {
  devStore.__resDevAuthSecret ??= Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return devStore.__resDevAuthSecret;
}

export function sessionSecret(env: { AUTH_SECRET?: string; NODE_ENV?: string } = process.env): string {
  if (env.NODE_ENV !== "production") return env.AUTH_SECRET || developmentSecret();
  // Fail closed: a missing or short secret would let anyone forge a session.
  if (!env.AUTH_SECRET || env.AUTH_SECRET.length < MIN_SECRET_LENGTH) {
    throw new Error(`AUTH_SECRET must be set to at least ${MIN_SECRET_LENGTH} characters. Sessions can't be signed or checked without it.`);
  }
  return env.AUTH_SECRET;
}
