import { connection } from "next/server";
import { ApiError } from "@/lib/api/client";
import { getCurrentUser } from "@/lib/auth/current-user";

/**
 * Reads from the API at request time (never prerendered), like any database query.
 * Every read first confirms the session with the backend (once per request), so a revoked
 * or signed-out-everywhere session never receives data.
 */
export async function live<T>(read: () => Promise<T>): Promise<T> {
  await connection();
  await getCurrentUser();
  return read();
}

/** Null instead of an error for a record that doesn't exist. */
export async function orNull<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await live(read);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
