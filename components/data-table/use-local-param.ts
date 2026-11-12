"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";

/**
 * One URL param that changes in the browser only: no server round trip, so what it drives
 * (an open drawer) reacts at once. The link stays shareable.
 */
export function useLocalParam(key: string) {
  const pathname = usePathname();
  const value = useSearchParams().get(key);

  const setValue = useCallback(
    (next: string | null) => {
      const params = new URLSearchParams(window.location.search);
      if (next) params.set(key, next);
      else params.delete(key);
      const query = params.toString();
      window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
    },
    [key, pathname],
  );

  return [value, setValue] as const;
}
