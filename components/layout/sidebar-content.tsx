"use client";

import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { ActiveSidebarNav, SidebarNav, sidebarLabelClass } from "./sidebar-nav";

type SidebarContentProps = {
  collapsed: boolean;
  onNavigate?: () => void;
  footer?: ReactNode;
};

/** Logo, navigation and footer; used by the desktop sidebar and the mobile drawer. */
export function SidebarContent({ collapsed, onNavigate, footer }: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-primary text-primary-foreground">
      {/* 18px padding centers the 28px badge in the 64px rail; same in both states. */}
      <div className="flex h-14 shrink-0 items-center px-[18px]">
        <Link
          href="/overview"
          onClick={onNavigate}
          aria-label="Recruiting Engagement System, go to Overview"
          className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-primary-foreground"
        >
          <span
            aria-hidden
            className="grid size-7 shrink-0 place-items-center rounded-md bg-accent text-xs font-bold text-accent-foreground"
          >
            RE
          </span>
          <span aria-hidden className={cn("min-w-0 leading-tight", sidebarLabelClass(collapsed))}>
            <span className="block text-sm font-semibold tracking-tight">Recruiting Engagement</span>
            <span className="block text-xs text-primary-ink-muted">System</span>
          </span>
        </Link>
      </div>
      <div className="scrollbar-on-dark min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-4">
        <Suspense fallback={<SidebarNav pathname={null} collapsed={collapsed} onNavigate={onNavigate} />}>
          <ActiveSidebarNav collapsed={collapsed} onNavigate={onNavigate} />
        </Suspense>
      </div>
      {footer ? <div className="shrink-0 border-t border-primary-border p-3">{footer}</div> : null}
    </div>
  );
}
