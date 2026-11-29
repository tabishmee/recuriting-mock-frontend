"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

function load(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key: string, value: string) {
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {
    // Storage blocked (private mode): filters just won't be remembered.
  }
  listeners.forEach((listener) => listener());
}

/** Only the remembered params, in a stable order, as a query string. */
function pick(params: URLSearchParams, keys: readonly string[]) {
  const kept = new URLSearchParams();
  for (const key of keys) params.getAll(key).forEach((value) => kept.append(key, value));
  return kept.toString();
}

/**
 * Remembers a page's filter params in localStorage until the user clears them, and brings them back
 * when the user returns to the page without any (from a record, the sidebar, or a new visit).
 * Returns true while the saved filters are being restored.
 */
export function usePersistedQuery(storageKey: string, keys: readonly string[]) {
  const router = useRouter();
  const pathname = usePathname();
  const current = pick(useSearchParams(), keys);
  const saved = useSyncExternalStore(subscribe, () => load(storageKey), () => null);
  const restoring = useRef(false);

  const restore = useEffectEvent(() => {
    const stored = load(storageKey);
    if (current || !stored) return;
    restoring.current = true;
    // Params this hook doesn't remember (e.g. `cols`) stay as they are.
    const next = new URLSearchParams(window.location.search);
    new URLSearchParams(stored).forEach((value, key) => next.append(key, value));
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  });

  // Runs on mount and each time the page is shown again (Next keeps visited pages alive while hidden).
  useEffect(() => restore(), []);

  useEffect(() => {
    if (restoring.current) {
      if (!current) return;
      restoring.current = false;
    }
    if (current !== (load(storageKey) ?? "")) save(storageKey, current);
  }, [current, storageKey]);

  return !current && Boolean(saved);
}
