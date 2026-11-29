"use client";

import { createContext, use, type ReactNode } from "react";
import { can, type Permission, type Viewer } from "@/lib/auth/permissions";

const ViewerContext = createContext<Promise<Viewer | null> | null>(null);

/** Takes the not-yet-awaited viewer promise from the platform layout, so the shell never waits on the session. */
export function PermissionsProvider({ viewer, children }: { viewer: Promise<Viewer | null>; children: ReactNode }) {
  return <ViewerContext value={viewer}>{children}</ViewerContext>;
}

/** Suspends until the session is known; keep callers inside a Suspense boundary (pages already are). */
export function useViewer(): Viewer | null {
  const viewer = use(ViewerContext);
  return viewer ? use(viewer) : null;
}

export function useCan(permission: Permission): boolean {
  return can(useViewer()?.role, permission);
}

/** Renders `children` only for roles that have the permission. */
export function Can({ permission, children, fallback = null }: { permission: Permission; children: ReactNode; fallback?: ReactNode }) {
  return useCan(permission) ? children : fallback;
}
