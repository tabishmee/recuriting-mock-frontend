"use client";

import { ArrowRightToLine, GripVertical, MoreHorizontal } from "lucide-react";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils/cn";

type KanbanCardProps = {
  /** Stable id shared across columns, so a moved card animates to its new place. */
  layoutKey: string;
  dragData: string;
  moveTargets: { id: string; title: string }[];
  onMove: (to: string) => void;
  extraMenuItems?: ReactNode;
  children: ReactNode;
};

/** Draggable card shell with a menu that offers the same moves to keyboard users. */
export function KanbanCard({ layoutKey, dragData, moveTargets, onMove, extraMenuItems, children }: KanbanCardProps) {
  const [dragging, setDragging] = useState(false);
  return (
    <motion.li
      layout="position"
      layoutId={`kanban-${layoutKey}`}
      transition={{ type: "spring", bounce: 0.12, duration: 0.45 }}
      className="list-none"
    >
      <div
        draggable
        onDragStart={(event) => {
          event.dataTransfer.setData("text/plain", dragData);
          event.dataTransfer.effectAllowed = "move";
          setDragging(true);
        }}
        onDragEnd={() => setDragging(false)}
        className={cn(
          "group relative rounded-lg border border-border bg-surface p-3 pr-9 shadow-card transition-[box-shadow,opacity,transform] duration-150 hover:-translate-y-px hover:shadow-pop",
          dragging && "scale-[0.98] opacity-50",
        )}
      >
        <GripVertical
          aria-hidden
          className="absolute top-3 left-1 size-3.5 cursor-grab text-ink-subtle opacity-0 transition-opacity group-hover:opacity-100"
        />
        {children}
        <div className="absolute top-1.5 right-1.5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Card actions">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-52">
              <DropdownMenuLabel>Move to</DropdownMenuLabel>
              {moveTargets.map((target) => (
                <DropdownMenuItem key={target.id} onSelect={() => onMove(target.id)}>
                  <ArrowRightToLine /> {target.title}
                </DropdownMenuItem>
              ))}
              {extraMenuItems ? (
                <>
                  <DropdownMenuSeparator />
                  {extraMenuItems}
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.li>
  );
}
