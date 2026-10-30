"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";
import { NAV_GROUPS, type NavItem } from "@/config/navigation";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";

function isActive(item: NavItem, pathname: string | null): boolean {
  if (!pathname) return false;
  const root = `/${item.href.split("/")[1]}`;
  return pathname === root || pathname.startsWith(`${root}/`);
}

type SidebarNavProps = {
  /** Null while the route is still resolving. */
  pathname: string | null;
  collapsed: boolean;
  /** Called after a link is chosen, e.g. to close the mobile drawer. */
  onNavigate?: () => void;
};

/** Navigation list, shared by the desktop sidebar and the mobile drawer. */
export function SidebarNav({ pathname, collapsed, onNavigate }: SidebarNavProps) {
  // Desktop sidebar and mobile drawer can both be mounted; keep their indicators apart.
  const indicatorId = useId();
  return (
    <nav aria-label="Main" className="flex flex-col gap-5 px-3">
      {NAV_GROUPS.map((group) => (
        <div key={group.label} className="flex flex-col gap-0.5">
          <p
            className={cn(
              "px-3 pb-1 text-[11px] font-semibold tracking-wider text-primary-ink-muted uppercase transition-opacity duration-200",
              collapsed && "sr-only",
            )}
          >
            {group.label}
          </p>
          {group.items.map((item) => {
            const active = isActive(item, pathname);
            const Icon = item.icon;
            return (
              <Tooltip key={item.href} content={item.label} side="right" disabled={!collapsed}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-primary-foreground",
                    active
                      ? "text-primary-foreground"
                      : "text-primary-ink-muted hover:bg-primary-hover hover:text-primary-foreground",
                    collapsed && "justify-center px-0",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId={indicatorId}
                      transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                      className="absolute inset-0 rounded-lg bg-primary-hover ring-1 ring-primary-border"
                    />
                  ) : null}
                  {active ? (
                    <span aria-hidden className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-accent-soft" />
                  ) : null}
                  <Icon aria-hidden className="relative size-4 shrink-0" />
                  <span className={cn("relative truncate", collapsed && "sr-only")}>{item.label}</span>
                </Link>
              </Tooltip>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

/** Reads the current route; rendered inside Suspense by the sidebar. */
export function ActiveSidebarNav(props: Omit<SidebarNavProps, "pathname">) {
  return <SidebarNav pathname={usePathname()} {...props} />;
}
