"use client";

import { useCallback, useEffect, useEffectEvent, useMemo, useSyncExternalStore } from "react";
import { pickColumnIds, resolveColumnIds } from "@/lib/utils/columns";
import { useSharedUrlState } from "./url-state-context";

export type ColumnPreferences = {
  /** Cookie holding the chosen ids, so the server can load values for just those columns. */
  cookie: string;
  /** The cookie as the server saw it, so the first paint matches what was loaded. */
  serverValue?: string | null;
  /** Column ids shown until the user picks their own. */
  defaults: string[];
  /** Most columns shown at once (columns that can't be hidden don't count). */
  max: number;
  /** Old column ids mapped to current ones, so saved choices survive renames. */
  aliases?: Record<string, string>;
  /** URL param that overrides the remembered choice (shareable links). */
  param?: string;
  /** localStorage key of a choice saved before the cookie; carried over once. */
  legacyStorageKey?: string;
};

const YEAR_SECONDS = 365 * 24 * 3600;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

function readCookie(name: string): string | null {
  const prefix = `${name}=`;
  const found = document.cookie.split("; ").find((part) => part.startsWith(prefix));
  return found === undefined ? null : decodeURIComponent(found.slice(prefix.length));
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${YEAR_SECONDS}; samesite=lax`;
  listeners.forEach((listener) => listener());
}

function readLegacy(key: string): string[] | null {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : null;
  } catch {
    return null;
  }
}

/** The visible column ids for a table: the URL's choice, else the remembered one, else the defaults. */
export function useColumnPreferences(preferences: ColumnPreferences | undefined, validIds: string[]) {
  const { searchParams, setParams, refresh } = useSharedUrlState();
  const cookie = preferences?.cookie ?? "";
  const remembered = useSyncExternalStore(
    subscribe,
    () => (cookie ? readCookie(cookie) : null),
    () => preferences?.serverValue ?? null,
  );
  const fromUrl = preferences?.param ? searchParams.get(preferences.param) : null;

  const valid = useMemo(() => new Set(validIds), [validIds]);
  const visible = useMemo(
    () =>
      preferences
        ? resolveColumnIds({ url: fromUrl, remembered }, { valid, defaults: preferences.defaults, max: preferences.max, aliases: preferences.aliases })
        : [],
    [preferences, fromUrl, remembered, valid],
  );

  const setVisible = useCallback(
    (ids: string[]) => {
      if (!preferences) return;
      writeCookie(preferences.cookie, ids.slice(0, preferences.max).join(","));
      // A shared link's columns give way to the new choice; either way the server reloads with the cookie.
      if (preferences.param && searchParams.has(preferences.param)) setParams({ [preferences.param]: null }, { resetPage: false });
      else refresh();
    },
    [preferences, searchParams, setParams, refresh],
  );

  const reset = useCallback(() => setVisible(preferences?.defaults ?? []), [preferences, setVisible]);

  const carryOver = useEffectEvent(() => {
    if (!preferences?.legacyStorageKey || readCookie(preferences.cookie) !== null) return;
    const legacy = readLegacy(preferences.legacyStorageKey);
    if (!legacy) return;
    const ids = pickColumnIds(legacy, valid, preferences.max, preferences.aliases);
    setVisible(ids.length ? ids : preferences.defaults);
  });
  useEffect(() => carryOver(), []);

  return { visible, setVisible, reset };
}
