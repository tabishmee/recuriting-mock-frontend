import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { isEmptyValue } from "@/lib/profiles/detail";
import { cn } from "@/lib/utils/cn";
import type { Flag } from "./cells";

export type RelatedRow = { id: string; copies: number; flagged: Flag[] };

export type Column<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Raw value; when every row is empty the column is dropped. */
  value?: (row: T) => unknown;
  className?: string;
};

/** Drops columns with no data in any row, so sparse tables stay narrow. */
export function visibleColumns<T>(columns: Column<T>[], rows: T[]): Column<T>[] {
  return columns.filter((column) => !column.value || rows.some((row) => !isEmptyValue(column.value!(row))));
}

/** A titled card that holds one table (or an empty state). */
export function TableCard({
  title,
  icon: Icon,
  count,
  description,
  actions,
  children,
  className,
}: {
  title: string;
  icon: LucideIcon;
  count?: number;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Icon aria-hidden className="size-4 text-ink-muted" />
            {title}
            {count !== undefined ? <span className="font-normal text-ink-muted tabular-nums">{count.toLocaleString("en-US")}</span> : null}
          </h2>
          {description ? <p className="mt-0.5 text-xs text-ink-muted">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </Card>
  );
}
