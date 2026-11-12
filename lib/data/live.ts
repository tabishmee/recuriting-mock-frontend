import { connection } from "next/server";
import { ApiError } from "@/lib/api/client";

/** Reads from the API at request time (never prerendered), like any database query. */
export async function live<T>(read: () => Promise<T>): Promise<T> {
  await connection();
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
