import { cookies } from "next/headers";
import { connection } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/config/auth";
import { sessionSecret } from "./secret";
import { signSessionToken, verifySessionToken, type SessionPayload } from "./session-token";

/** Cookie-backed session helpers. `startSession`/`endSession` work only in server actions and route handlers. */

export async function readSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  // The expiry check reads the current time; mark this as request-time work
  // first so Cache Components never tries to prerender it.
  await connection();
  return verifySessionToken(token, sessionSecret());
}

/** Issues (or re-issues, after the session version changed) the signed cookie. */
export async function startSession(userId: string, sessionVersion: number): Promise<void> {
  const token = await signSessionToken(
    { sub: userId, ver: sessionVersion, exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000 },
    sessionSecret(),
  );
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
