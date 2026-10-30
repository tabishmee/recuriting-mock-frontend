import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

export type MasterListItem = { id: string; title: string; subtitle?: string; meta?: ReactNode };

type MasterListProps = {
  label: string;
  items: MasterListItem[];
  selectedId: string | null;
  hrefFor: (id: string) => string;
  footer?: ReactNode;
};

/** Left-hand list of a master/detail screen. Selection lives in the URL. */
export function MasterList({ label, items, selectedId, hrefFor, footer }: MasterListProps) {
  return (
    <Card className="overflow-hidden">
      <nav aria-label={label}>
        <ul className="divide-y divide-border">
          {items.map((item) => {
            const selected = item.id === selectedId;
            return (
              <li key={item.id}>
                <Link
                  href={hrefFor(item.id)}
                  scroll={false}
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    "relative block px-4 py-3 transition-colors duration-150",
                    selected ? "bg-accent-soft" : "hover:bg-surface-muted",
                  )}
                >
                  {selected ? <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent" /> : null}
                  <span className="block truncate text-sm font-medium text-ink">{item.title}</span>
                  {item.subtitle ? <span className="mt-0.5 block truncate text-xs text-ink-muted">{item.subtitle}</span> : null}
                  {item.meta ? <span className="mt-1.5 flex flex-wrap gap-1">{item.meta}</span> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {footer ? <div className="border-t border-border p-3">{footer}</div> : null}
    </Card>
  );
}
