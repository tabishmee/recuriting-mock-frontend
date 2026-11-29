"use client";

import { useOptimistic, useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import type { BadgeTone } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import { KanbanCard } from "./kanban-card";

export type KanbanColumn<T> = {
  id: string;
  title: string;
  tone: BadgeTone;
  /** Total items in this column, which may exceed the loaded `items`. */
  total: number;
  items: T[];
  hint?: string;
};

export type KanbanBoardProps<T> = {
  label: string;
  columns: KanbanColumn<T>[];
  getId: (item: T) => string;
  renderCard: (item: T) => ReactNode;
  /** Extra menu entries under "Move to", e.g. a reset action. */
  renderMenuItems?: (item: T, columnId: string) => ReactNode;
  /** Resolves with an error message to roll the move back. */
  onMove: (item: T, from: string, to: string) => Promise<string | null>;
  /** View only: no dragging and no "Move to" entries (for roles that can't change statuses). */
  readOnly?: boolean;
};

type Move = { id: string; from: string; to: string };

// Static class names so Tailwind can see them.
const DOT_CLASS: Record<BadgeTone, string> = {
  neutral: "bg-border-strong",
  outline: "bg-border-strong",
  accent: "bg-accent",
  strong: "bg-strong",
  possible: "bg-possible",
  ncq: "bg-ncq",
  danger: "bg-danger",
};

function applyMove<T>(columns: KanbanColumn<T>[], getId: (item: T) => string, move: Move): KanbanColumn<T>[] {
  const item = columns.find((column) => column.id === move.from)?.items.find((candidate) => getId(candidate) === move.id);
  if (!item) return columns;
  return columns.map((column) => {
    if (column.id === move.from) {
      return { ...column, total: column.total - 1, items: column.items.filter((candidate) => getId(candidate) !== move.id) };
    }
    if (column.id === move.to) return { ...column, total: column.total + 1, items: [item, ...column.items] };
    return column;
  });
}

/**
 * Columns of cards. Cards move by mouse drag or by the keyboard-accessible
 * "Move to" menu; moves show immediately and roll back if the server declines.
 */
export function KanbanBoard<T>({ label, columns, getId, renderCard, renderMenuItems, onMove, readOnly = false }: KanbanBoardProps<T>) {
  const [board, applyOptimistic] = useOptimistic(columns, (state, move: Move) => applyMove(state, getId, move));
  const [, startTransition] = useTransition();
  const [dragOver, setDragOver] = useState<string | null>(null);

  const move = (item: T, from: string, to: string) => {
    if (from === to || readOnly) return;
    startTransition(async () => {
      applyOptimistic({ id: getId(item), from, to });
      const error = await onMove(item, from, to);
      if (error) toast.error(error);
    });
  };

  const handleDrop = (to: string, data: string) => {
    const separator = data.indexOf(":");
    const from = data.slice(0, separator);
    const id = data.slice(separator + 1);
    const item = board.find((column) => column.id === from)?.items.find((candidate) => getId(candidate) === id);
    if (item) move(item, from, to);
  };

  return (
    <div aria-label={label} className="stagger-children grid auto-cols-[minmax(17rem,1fr)] grid-flow-col gap-4 overflow-x-auto pb-2">
      {board.map((column) => (
        <section
          key={column.id}
          aria-label={`${column.title}, ${column.total} items`}
          onDragOver={(event) => {
            if (readOnly) return;
            event.preventDefault();
            if (dragOver !== column.id) setDragOver(column.id);
          }}
          onDragLeave={() => setDragOver((current) => (current === column.id ? null : current))}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(null);
            handleDrop(column.id, event.dataTransfer.getData("text/plain"));
          }}
          className={cn(
            "flex min-h-72 flex-col rounded-lg border bg-surface-sunken/60 transition-colors duration-150",
            dragOver === column.id ? "border-accent bg-accent-soft/60" : "border-border",
          )}
        >
          <header className="flex items-center justify-between gap-2 px-3 pt-3 pb-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <span aria-hidden className={cn("size-2 rounded-full", DOT_CLASS[column.tone])} />
              {column.title}
            </h3>
            <span className="text-xs text-ink-muted tabular-nums">{formatNumber(column.total)}</span>
          </header>
          <ol className="flex flex-1 flex-col gap-2 px-2 pb-2">
            {column.items.map((item) => (
              <KanbanCard
                key={getId(item)}
                layoutKey={getId(item)}
                dragData={`${column.id}:${getId(item)}`}
                moveTargets={readOnly ? [] : board.filter((target) => target.id !== column.id).map(({ id, title }) => ({ id, title }))}
                draggable={!readOnly}
                onMove={(to) => move(item, column.id, to)}
                extraMenuItems={renderMenuItems?.(item, column.id)}
              >
                {renderCard(item)}
              </KanbanCard>
            ))}
            {column.items.length === 0 ? (
              <li className="rounded-lg border border-dashed border-border-strong px-3 py-6 text-center text-xs text-ink-muted">
                {readOnly ? "Nothing here" : "Drop a card here"}
              </li>
            ) : null}
          </ol>
          {column.hint ? <p className="px-3 pb-3 text-xs text-ink-muted">{column.hint}</p> : null}
        </section>
      ))}
    </div>
  );
}
