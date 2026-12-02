import { redirect } from "next/navigation";
import { cache } from "react";
import { ACCOUNT_PATH, type SignOutReason } from "@/config/auth";
import { ApiError } from "@/lib/api/client";
import { authApi, type SessionActor } from "@/lib/api/users";
import type { CurrentUser } from "@/lib/types";
import { demoCurrentUser } from "@/lib/demo/store";
import { can, deniedMessage, type Permission, type Viewer } from "./permissions";
import { readSession } from "./session";

const SESSION_ENDED = new Set(["session_invalid", "revoked"]);

/** Where everyone with the bootstrap default password is sent, and what actions answer meanwhile. */
export const PASSWORD_REQUIRED_PATH = `${ACCOUNT_PATH}?required=1`;
export const DEFAULT_PASSWORD_MESSAGE = "Change the default password first.";

/** Revoked people get their own notice on the sign-in page; anything else is an ended session. */
function reasonOf(error: ApiError): SignOutReason {
  const details = typeof error.details === "object" && error.details ? (error.details as Record<string, unknown>) : {};
  return error.code === "revoked" || details.reason === "revoked" || details.status === "revoked" ? "revoked" : "expired";
}

/** The session checked with the backend (active, session version still current), once per request. */
const confirmSession = cache(async (): Promise<CurrentUser> => {
  if (process.env.DEMO_MODE !== "false") return demoCurrentUser;
  const session = await readSession();
  if (!session) redirect("/login");
  try {
    return { ...(await authApi.session(session.sub, session.ver)), sessionVersion: session.ver };
  } catch (error) {
    // Only a rejected session signs out; a wrong API key or an outage stays an error, not a logout.
    if (error instanceof ApiError && SESSION_ENDED.has(error.code)) redirect(`/signed-out?reason=${reasonOf(error)}`);
    throw error;
  }
});

/**
 * The signed-in user. No cookie: the sign-in page. A session the backend rejects: /signed-out, which clears the cookie
 * first (no redirect loop). While the account has the default password, every page but Account goes to
 * /account?required=1; only the Account page and the app frame pass `allowDefaultPassword`.
 * Reads cookies, so callers must sit inside a Suspense boundary (or a server action / route handler).
 */
export async function getCurrentUser({ allowDefaultPassword = false }: { allowDefaultPassword?: boolean } = {}): Promise<CurrentUser> {
  const user = await confirmSession();
  if (user.usesDefaultPassword && !allowDefaultPassword) redirect(PASSWORD_REQUIRED_PATH);
  return user;
}

/** What the browser may know for hiding controls; null when there's no valid session. Never rejects. */
export function getViewer(): Promise<Viewer | null> {
  return getCurrentUser({ allowDefaultPassword: true }).then(
    ({ id, role }) => ({ id, role }),
    () => null,
  );
}

/** Headers the backend needs to know who is acting. */
export const actorOf = (user: Pick<CurrentUser, "id" | "sessionVersion">): SessionActor => ({ id: user.id, version: user.sessionVersion });

export type Authorized = { ok: true; user: CurrentUser } | { ok: false; error: string };

/**
 * For server actions: the signed-in user when their role allows `permission`, otherwise a message to show.
 * Refuses everything while the default password is in use, except the person's own account (`allowDefaultPassword`).
 */
export async function authorize(permission?: Permission, { allowDefaultPassword = false }: { allowDefaultPassword?: boolean } = {}): Promise<Authorized> {
  let user: CurrentUser;
  try {
    user = await getCurrentUser({ allowDefaultPassword: true });
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, error: "The server didn't respond. Try again in a moment." };
    throw error;
  }
  if (user.usesDefaultPassword && !allowDefaultPassword) return { ok: false, error: DEFAULT_PASSWORD_MESSAGE };
  if (permission && !can(user.role, permission)) return { ok: false, error: deniedMessage(permission) };
  return { ok: true, user };
}
