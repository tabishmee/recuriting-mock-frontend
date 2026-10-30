import { redirect } from "next/navigation";
import { findUserById } from "@/lib/data/auth";
import type { User } from "@/lib/types";
import { readSession } from "./session";

/**
 * The signed-in user, verified on the server from the session cookie. Sends
 * the browser to the sign-in page when there's no valid session. Reads
 * cookies, so callers must sit inside a Suspense boundary (or a server action).
 */
export async function getCurrentUser(): Promise<User> {
  const session = await readSession();
  const user = session ? await findUserById(session.sub) : null;
  if (!user) redirect("/login");
  return user;
}

/** Like getCurrentUser, but only lets administrators through. */
export async function requireAdmin(): Promise<User | null> {
  const user = await getCurrentUser();
  return user.role === "admin" ? user : null;
}
