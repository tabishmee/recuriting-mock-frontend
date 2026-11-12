import { connection } from "next/server";
import { getMockDatabase, type MockDatabase } from "@/lib/mock/store";

/**
 * The bridge to the in-memory store for what the dashboard still owns (people, sign-in, content).
 * `connection()` marks every read as request-time data, so pages always render fresh values.
 */
export async function readDb<T>(read: (db: MockDatabase) => T): Promise<T> {
  await connection();
  return read(getMockDatabase());
}

export async function writeDb<T>(write: (db: MockDatabase) => T): Promise<T> {
  await connection();
  return write(getMockDatabase());
}
