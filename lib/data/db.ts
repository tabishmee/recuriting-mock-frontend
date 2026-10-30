import { connection } from "next/server";
import { getMockDatabase, type MockDatabase } from "@/lib/mock/store";

/**
 * The only bridge between repositories and the mock store. `connection()`
 * marks every read as request-time data, exactly like a real database query
 * would be, so pages always render fresh values. When the API lands, the
 * repository bodies switch to `fetch` and this file goes away.
 */
export async function readDb<T>(read: (db: MockDatabase) => T): Promise<T> {
  await connection();
  return read(getMockDatabase());
}

let version = 0;

/** Mutations bump a version so cached match results are recomputed. */
export async function writeDb<T>(write: (db: MockDatabase) => T): Promise<T> {
  await connection();
  const result = write(getMockDatabase());
  version += 1;
  return result;
}

export function dataVersion(): number {
  return version;
}

export function paginate<T>(rows: T[], page: number, pageSize: number) {
  const lastPage = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(Math.max(1, page), lastPage);
  return {
    rows: rows.slice((safePage - 1) * pageSize, safePage * pageSize),
    total: rows.length,
    page: safePage,
    pageSize,
  };
}

type Comparable = string | number | boolean | null | undefined;

/** Stable comparator with empty values always last, whatever the direction. */
export function compareBy<T>(read: (row: T) => Comparable, desc: boolean) {
  return (a: T, b: T) => {
    const left = read(a);
    const right = read(b);
    const leftEmpty = left === null || left === undefined || left === "";
    const rightEmpty = right === null || right === undefined || right === "";
    if (leftEmpty || rightEmpty) return Number(leftEmpty) - Number(rightEmpty);
    const order = typeof left === "string" && typeof right === "string"
      ? left.localeCompare(right)
      : Number(left) - Number(right);
    return desc ? -order : order;
  };
}
