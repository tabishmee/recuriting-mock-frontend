"use client";

import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

const STORAGE_KEY = "pg.sidebar.collapsed";
const listeners = new Set<() => void>();
// Fallback when storage is blocked, so the toggle still works for the session.
let memoryCollapsed = false;

function readCollapsed(): boolean {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === null ? memoryCollapsed : stored === "1";
  } catch {
    return memoryCollapsed;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

type SidebarState = {
  collapsed: boolean;
  toggle: () => void;
  /** False until after the first paint, so a remembered state doesn't animate in on load. */
  animate: boolean;
};

const SidebarContext = createContext<SidebarState | null>(null);

/** Remembers the collapsed icon mode per browser. */
export function SidebarProvider({ children }: { children: ReactNode }) {
  const collapsed = useSyncExternalStore(subscribe, readCollapsed, () => false);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    // Two frames: the stored state is applied first, transitions switch on after.
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setAnimate(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);

  const toggle = useCallback(() => {
    memoryCollapsed = !readCollapsed();
    try {
      window.localStorage.setItem(STORAGE_KEY, memoryCollapsed ? "1" : "0");
    } catch {
      // Storage unavailable (private mode): the in-memory value still applies.
    }
    listeners.forEach((listener) => listener());
  }, []);

  return <SidebarContext value={{ collapsed, toggle, animate }}>{children}</SidebarContext>;
}

export function useSidebar(): SidebarState {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebar must be used inside SidebarProvider.");
  return context;
}
