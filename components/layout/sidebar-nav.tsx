"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";
import { NAV_GROUPS, type NavItem } from "@/config/navigation";
import { useViewer } from "@/components/auth/permissions-provider";
import { Tooltip } from "@/components/ui/tooltip";
import { can } from "@/lib/auth/permissions";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

function isActive(item: NavItem, pathname: string | null): boolean {
  if (!pathname) return false;
  const root = `/${item.href.split("/")[1]}`;
  return pathname === root || pathname.startsWith(`${root}/`);
}

/**
 * Labels fade instead of disappearing, so nothing reflows while the sidebar
 * width animates. On expand they wait a moment so text never appears squeezed.
 */
export const sidebarLabelClass = (collapsed: boolean) =>
  cn(
    "whitespace-nowrap transition-opacity duration-200",
    collapsed ? "pointer-events-none opacity-0" : "opacity-100 delay-100",
  );

type SidebarNavProps = {
  /** Null while the route is still resolving. */
  pathname: string | null;
  /** Null while the session is still resolving: items that need a permission stay hidden until then. */
  role?: Role | null;
  collapsed: boolean;
  /** Called after a link is chosen, e.g. to close the mobile drawer. */
  onNavigate?: () => void;
};

/**
 * Navigation list, shared by the desktop sidebar and the mobile drawer.
 * Geometry is identical in both states: 12px list padding + 12px link padding
 * puts every icon 24px from the edge, exactly centered in the 64px rail.
 */
export function SidebarNav({ pathname, role = null, collapsed, onNavigate }: SidebarNavProps) {
  // Desktop sidebar and mobile drawer can both be mounted; keep their indicators apart.
  const indicatorId = useId();
  const groups = NAV_GROUPS.map((group) => ({ ...group, items: group.items.filter((item) => !item.permission || can(role, item.permission)) }));
  return (
    <nav aria-label="Main" className="flex flex-col gap-3 px-3">
      {groups.map((group, index) => (
        <div key={group.label} className="flex flex-col gap-0.5">
          {/* Fixed height in both states, so items below never jump. */}
          <div className="relative h-7">
            <p
              className={cn(
                "absolute inset-x-3 bottom-1.5 text-[11px] font-semibold tracking-wider text-primary-ink-muted uppercase",
                sidebarLabelClass(collapsed),
              )}
            >
              {group.label}
            </p>
            {index > 0 ? (
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-3 top-1/2 h-px bg-primary-border transition-opacity duration-200",
                  collapsed ? "opacity-100 delay-100" : "opacity-0",
                )}
              />
            ) : null}
          </div>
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
                    "relative flex h-9 items-center gap-3 overflow-hidden rounded-lg px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-primary-foreground",
                    active
                      ? "text-primary-foreground"
                      : "text-primary-ink-muted hover:bg-primary-hover hover:text-primary-foreground",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId={indicatorId}
                      transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                      className="absolute inset-0 rounded-lg bg-primary-hover ring-1 ring-primary-border ring-inset"
                    />
                  ) : null}
                  {active ? (
                    <span aria-hidden className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full bg-accent-soft" />
                  ) : null}
                  <Icon aria-hidden className="relative size-4 shrink-0" />
                  <span className={cn("relative", sidebarLabelClass(collapsed))}>{item.label}</span>
                </Link>
              </Tooltip>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

/** Reads the current route and the viewer's role; rendered inside Suspense by the sidebar. */
export function ActiveSidebarNav(props: Omit<SidebarNavProps, "pathname" | "role">) {
  return <SidebarNav pathname={usePathname()} role={useViewer()?.role ?? null} {...props} />;
}
