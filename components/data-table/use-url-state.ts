"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useOptimistic, useRef, useTransition } from "react";

export type UrlPatch = Record<string, string | string[] | null>;

/** Rapid changes (ticking several boxes) inside this window become one request. */
const COALESCE_MS = 150;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Reads and writes list state (filters, sort, page, selection) in the URL so
 * server components can query the data layer and links stay shareable.
 * Changes show instantly (optimistic) while the server loads the new results.
 */
export function useUrlState() {
  const router = useRouter();
  const pathname = usePathname();
  const urlQuery = useSearchParams().toString();
  const [query, setQuery] = useOptimistic(urlQuery);
  const [isPending, startTransition] = useTransition();
  const latest = useRef(0);

  const searchParams = useMemo(() => new URLSearchParams(query), [query]);

  const getList = useCallback(
    (key: string) => searchParams.get(key)?.split(",").filter(Boolean) ?? [],
    [searchParams],
  );

  const setParams = useCallback(
    (patch: UrlPatch, { resetPage = true }: { resetPage?: boolean } = {}) => {
      // Builds on the optimistic query, so quick successive changes add up instead of overwriting each other.
      const next = new URLSearchParams(query);
      for (const [key, value] of Object.entries(patch)) {
        const serialized = Array.isArray(value) ? value.join(",") : value;
        if (serialized) next.set(key, serialized);
        else next.delete(key);
      }
      if (resetPage && !("page" in patch)) next.delete("page");
      const nextQuery = next.toString();
      const id = ++latest.current;
      startTransition(async () => {
        setQuery(nextQuery);
        await wait(COALESCE_MS);
        if (id !== latest.current) return; // A newer change replaced this one.
        startTransition(() => router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false }));
      });
    },
    [pathname, query, router, setQuery],
  );

  /** Re-renders the page on the server with the same URL (e.g. after a cookie changed). */
  const refresh = useCallback(() => startTransition(() => router.refresh()), [router]);

  return { searchParams, getList, setParams, refresh, isPending };
}
