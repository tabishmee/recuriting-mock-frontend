"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";

/**
 * Next keeps a visited page alive (hidden) after you leave it, with all its form state.
 * This remounts its children every time the page is left, so "New campaign" or "New preset"
 * always opens blank at the first step instead of showing what was typed or saved last time.
 */
export function FreshOnReturn({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0);
  useEffect(() => () => setVisit((count) => count + 1), []);
  return <Fragment key={visit}>{children}</Fragment>;
}
