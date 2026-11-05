"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

export type ColumnPreferences = {
  /** localStorage key; one per table. */
  storageKey: string;
  /** Column ids shown until the user picks their own. */
  defaults: string[];
  /** Most columns shown at once (columns that can't be hidden don't count). */
  max: number;
};

const listeners = new Set<() => void>();
const memory = new Map<string, string>();

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, value: string) {
  memory.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage blocked (private mode): the in-memory copy still applies this session.
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The visible column ids for a table, remembered per browser. */
export function useColumnPreferences({ storageKey, defaults, max }: ColumnPreferences, validIds: string[]) {
  const raw = useSyncExternalStore(subscribe, () => read(storageKey), () => null);

  const visible = useMemo(() => {
    const known = new Set(validIds);
    let stored: unknown = null;
    try {
      stored = raw ? JSON.parse(raw) : null;
    } catch {
      stored = null;
    }
    const chosen = Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string" && known.has(id)) : defaults;
    return chosen.slice(0, max);
  }, [raw, validIds, defaults, max]);

  const setVisible = useCallback((ids: string[]) => write(storageKey, JSON.stringify(ids.slice(0, max))), [storageKey, max]);
  const reset = useCallback(() => write(storageKey, JSON.stringify(defaults)), [storageKey, defaults]);

  return { visible, setVisible, reset };
}
