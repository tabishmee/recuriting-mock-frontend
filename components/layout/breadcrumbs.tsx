"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SCOPED_SEGMENT_LABELS, SEGMENT_LABELS } from "@/config/navigation";

/** Labels for dynamic segments, keyed by the parent segment. */
const DYNAMIC_LABELS: Record<string, (segment: string) => string> = {
  profiles: () => "Profile",
  campaigns: () => "Campaign",
  "filter-presets": () => "Preset",
};

function labelFor(segment: string, parent: string | undefined): string {
  const scoped = parent ? SCOPED_SEGMENT_LABELS[parent]?.[segment] : undefined;
  return scoped ?? SEGMENT_LABELS[segment] ?? (parent && DYNAMIC_LABELS[parent]?.(segment)) ?? segment;
}

export function Breadcrumbs() {
  const segments = usePathname().split("/").filter(Boolean);
  const crumbs = segments.map((segment, index) => ({
    href: `/${segments.slice(0, index + 1).join("/")}`,
    label: labelFor(decodeURIComponent(segment), segments[index - 1]),
  }));

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 text-sm">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb.href} className="flex items-center gap-1.5">
              {index > 0 ? <ChevronRight aria-hidden className="size-3.5 text-ink-subtle" /> : null}
              {last ? (
                <span aria-current="page" className="font-medium text-ink">
                  {crumb.label}
                </span>
              ) : (
                <Link href={crumb.href} className="text-ink-muted transition-colors hover:text-ink">
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
