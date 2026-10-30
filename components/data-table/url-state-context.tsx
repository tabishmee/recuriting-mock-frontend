"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useUrlState } from "./use-url-state";

type UrlState = ReturnType<typeof useUrlState>;

const UrlStateContext = createContext<UrlState | null>(null);

/** One shared transition for a table and its toolbar, so any change dims the rows. */
export function UrlStateProvider({ children }: { children: ReactNode }) {
  return <UrlStateContext value={useUrlState()}>{children}</UrlStateContext>;
}

export function useSharedUrlState(): UrlState {
  const context = useContext(UrlStateContext);
  if (!context) throw new Error("useSharedUrlState must be used inside UrlStateProvider.");
  return context;
}
