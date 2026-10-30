"use client";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/utils/format";
import { useSharedUrlState } from "./url-state-context";

type PaginationProps = { page: number; pageSize: number; total: number };

/** Server-style pagination: only page numbers travel through the URL. */
export function Pagination({ page, pageSize, total }: PaginationProps) {
  const { setParams } = useSharedUrlState();
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const goTo = (next: number) => setParams({ page: next > 1 ? String(next) : null }, { resetPage: false });

  const controls = [
    { label: "First page", icon: ChevronsLeft, target: 1, disabled: page <= 1 },
    { label: "Previous page", icon: ChevronLeft, target: page - 1, disabled: page <= 1 },
    { label: "Next page", icon: ChevronRight, target: page + 1, disabled: page >= lastPage },
    { label: "Last page", icon: ChevronsRight, target: lastPage, disabled: page >= lastPage },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3 text-xs text-ink-muted">
      <p aria-live="polite" className="tabular-nums">
        Showing <span className="font-medium text-ink">{formatNumber(from)}</span>–
        <span className="font-medium text-ink">{formatNumber(to)}</span> of{" "}
        <span className="font-medium text-ink">{formatNumber(total)}</span>
      </p>
      <div className="flex items-center gap-1">
        <span className="mr-2 tabular-nums">
          Page {formatNumber(page)} of {formatNumber(lastPage)}
        </span>
        {controls.map(({ label, icon: Icon, target, disabled }) => (
          <Button
            key={label}
            variant="secondary"
            size="icon-sm"
            aria-label={label}
            disabled={disabled}
            onClick={() => goTo(target)}
          >
            <Icon />
          </Button>
        ))}
      </div>
    </div>
  );
}
