"use client";

import { motion } from "motion/react";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { cn } from "@/lib/utils/cn";

export type RouteTab = { label: string; href: string; count?: number };

type TabsBarProps = { tabs: RouteTab[]; activeHref: string | null; label: string };

/** Label that pulses gently while its link's navigation is still loading. */
function TabLabel({ children }: { children: React.ReactNode }) {
  const { pending } = useLinkStatus();
  return <span className={cn("flex items-center gap-2", pending && "animate-pulse")}>{children}</span>;
}

/**
 * Underlined link tabs. The underline moves to the clicked tab immediately
 * (before the route resolves) so switching feels instant.
 */
export function TabsBar({ tabs, activeHref, label }: TabsBarProps) {
  const indicatorId = useId();
  const [clicked, setClicked] = useState<{ href: string; from: string | null } | null>(null);
  const shownHref = clicked && clicked.from === activeHref ? clicked.href : activeHref;

  return (
    <nav aria-label={label} className="mb-6 border-b border-border">
      <ul className="scrollbar-none -mb-px flex gap-6 overflow-x-auto">
        {tabs.map((tab) => {
          const active = tab.href === shownHref;
          return (
            <li key={tab.href} className="shrink-0">
              <Link
                href={tab.href}
                aria-current={tab.href === activeHref ? "page" : undefined}
                onClick={() => setClicked({ href: tab.href, from: activeHref })}
                className={cn(
                  "relative flex h-10 items-center text-sm font-medium transition-colors duration-150",
                  active ? "text-ink" : "text-ink-muted hover:text-ink",
                )}
              >
                <TabLabel>
                  {tab.label}
                  {tab.count !== undefined ? (
                    <span className="rounded-md bg-surface-sunken px-1.5 text-xs text-ink-muted tabular-nums">
                      {tab.count.toLocaleString("en-US")}
                    </span>
                  ) : null}
                </TabLabel>
                {active ? (
                  <motion.span
                    layoutId={indicatorId}
                    transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent"
                  />
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Picks the tab whose href is the longest prefix of the current path. */
export function RouteTabs({ tabs, label }: { tabs: RouteTab[]; label: string }) {
  const pathname = usePathname();
  const active = tabs
    .filter((tab) => pathname === tab.href || pathname.startsWith(`${tab.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
  return <TabsBar tabs={tabs} activeHref={active?.href ?? null} label={label} />;
}
