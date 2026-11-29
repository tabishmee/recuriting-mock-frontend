"use client";

import { motion } from "motion/react";
import { usePathname, useSearchParams } from "next/navigation";
import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type ProfileTab = { id: string; label: string; count?: number; alert?: boolean; content: ReactNode };

/** Underlined tabs with counts; the active tab lives in `?tab=` so it survives refresh and links. */
export function ProfileTabs({ tabs }: { tabs: ProfileTab[] }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const baseId = useId();
  const urlTab = searchParams.get("tab");
  const [clicked, setClicked] = useState<{ tab: string; from: string | null } | null>(null);
  const wanted = clicked && clicked.from === urlTab ? clicked.tab : urlTab;
  const active = tabs.find((tab) => tab.id === wanted) ?? tabs[0]!;

  const select = (id: string) => {
    setClicked({ tab: id, from: urlTab });
    const params = new URLSearchParams(searchParams.toString());
    if (id === tabs[0]!.id) params.delete("tab");
    else params.set("tab", id);
    const query = params.toString();
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const index = tabs.indexOf(active) + (event.key === "ArrowRight" ? 1 : -1);
    const next = tabs[(index + tabs.length) % tabs.length]!;
    select(next.id);
    document.getElementById(`${baseId}-tab-${next.id}`)?.focus();
  };

  return (
    <>
      <div className="sticky top-0 z-10 -mx-1 mb-5 border-b border-border bg-background px-1">
        <div role="tablist" aria-label="Profile sections" onKeyDown={onKeyDown} className="scrollbar-none -mb-px flex gap-5 overflow-x-auto pr-8 max-xl:[mask-image:linear-gradient(to_right,black_calc(100%-2.5rem),transparent)]">
          {tabs.map((tab) => {
            const selected = tab.id === active.id;
            return (
              <button
                key={tab.id}
                id={`${baseId}-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(tab.id)}
                className={cn(
                  "relative flex h-10 shrink-0 items-center gap-1.5 text-sm font-medium transition-colors duration-150",
                  selected ? "text-ink" : "text-ink-muted hover:text-ink",
                )}
              >
                {tab.label}
                {tab.count !== undefined ? (
                  <span
                    className={cn(
                      "rounded-md px-1.5 text-xs tabular-nums",
                      tab.alert && tab.count ? "bg-possible-soft text-possible" : "bg-surface-sunken text-ink-muted",
                    )}
                  >
                    {tab.count.toLocaleString("en-US")}
                  </span>
                ) : null}
                {selected ? (
                  <motion.span
                    layoutId={`${baseId}-indicator`}
                    transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${active.id}`} className="min-w-0">
        {active.content}
      </div>
    </>
  );
}
