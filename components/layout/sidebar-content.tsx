"use client";

import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { ActiveSidebarNav, SidebarNav } from "./sidebar-nav";

type SidebarContentProps = {
  collapsed: boolean;
  onNavigate?: () => void;
  footer?: ReactNode;
};

/** Logo, navigation and footer; used by the desktop sidebar and the mobile drawer. */
export function SidebarContent({ collapsed, onNavigate, footer }: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-primary text-primary-foreground">
      <div className={cn("flex h-14 shrink-0 items-center gap-2.5 px-5", collapsed && "justify-center px-0")}>
        <Link
          href="/overview"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-primary-foreground"
        >
          <span
            aria-hidden
            className="grid size-7 shrink-0 place-items-center rounded-md bg-accent text-xs font-bold text-accent-foreground"
          >
            RE
          </span>
          <span className={cn("min-w-0 leading-tight", collapsed && "sr-only")}>
            <span className="block truncate text-sm font-semibold tracking-tight">Recruiting Engagement</span>
            <span className="block truncate text-xs text-primary-ink-muted">System</span>
          </span>
        </Link>
      </div>
      <div className="scrollbar-on-dark min-h-0 flex-1 overflow-y-auto py-4">
        <Suspense fallback={<SidebarNav pathname={null} collapsed={collapsed} onNavigate={onNavigate} />}>
          <ActiveSidebarNav collapsed={collapsed} onNavigate={onNavigate} />
        </Suspense>
      </div>
      {footer ? <div className="shrink-0 border-t border-primary-border p-3">{footer}</div> : null}
    </div>
  );
}
