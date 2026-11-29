"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type InviteLinks = { linkFor: (userId: string) => string | null; remember: (userId: string, url: string | null) => void };

const InviteLinksContext = createContext<InviteLinks>({ linkFor: () => null, remember: () => {} });

/**
 * Invite links the API returned in this visit. It only returns one where emails are logged instead of sent
 * (development), so "Copy invite link" appears only there. Never stored.
 */
export function InviteLinksProvider({ children }: { children: ReactNode }) {
  const [links, setLinks] = useState<Record<string, string>>({});
  const remember = useCallback((userId: string, url: string | null) => {
    if (url) setLinks((current) => ({ ...current, [userId]: url }));
  }, []);
  const value = useMemo(() => ({ linkFor: (userId: string) => links[userId] ?? null, remember }), [links, remember]);
  return <InviteLinksContext value={value}>{children}</InviteLinksContext>;
}

export const useInviteLinks = () => useContext(InviteLinksContext);

/** Copies text; false when the browser blocks the clipboard. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
