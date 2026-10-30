"use client";

import { FolderPlus, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { MAX_CRITERIA_DEPTH } from "@/config/constants";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { CriteriaGroup as Group } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { useBuilder } from "./builder-context";
import { CriteriaRule } from "./criteria-rule";

const COMBINATOR_OPTIONS = [
  { value: "and", label: "AND" },
  { value: "or", label: "OR" },
] as const;

type CriteriaGroupProps = { group: Group; depth: number; onRemove?: () => void };

/** Short vertical line with the combinator pill, drawn between siblings. */
function Connector({ combinator }: { combinator: Group["combinator"] }) {
  return (
    <div aria-hidden className="relative flex h-7 items-center pl-6">
      <span className="absolute top-0 bottom-0 left-2.5 w-px bg-border-strong" />
      <span
        className={cn(
          "relative z-10 -ml-3.5 rounded-md border px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase",
          combinator === "and" ? "border-accent/30 bg-accent-soft text-accent" : "border-possible/30 bg-possible-soft text-possible",
        )}
      >
        {combinator}
      </span>
    </div>
  );
}

/** A group of rules and nested groups joined by AND/OR. Depth starts at 1 for the root. */
export function CriteriaGroup({ group, depth, onRemove }: CriteriaGroupProps) {
  const { issues, updateNode, removeNode, addRule, addGroup } = useBuilder();
  const issue = issues.get(group.id);
  const isRoot = depth === 1;
  const canNest = depth < MAX_CRITERIA_DEPTH;
  const railClass = group.combinator === "and" ? "border-l-accent" : "border-l-possible";

  return (
    <section
      aria-label={isRoot ? "Criteria" : `Nested ${group.combinator.toUpperCase()} group`}
      className={cn(
        "flex flex-col gap-2 rounded-lg",
        !isRoot && cn("border border-l-2 border-border bg-surface-muted p-3", railClass),
        issue && "border-danger",
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-2 pb-1">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <SegmentedControl
            aria-label="Combine rules with"
            size="sm"
            value={group.combinator}
            options={COMBINATOR_OPTIONS}
            onValueChange={(combinator) =>
              updateNode(group.id, (node) => (node.kind === "group" ? { ...node, combinator } : node))
            }
          />
          <span>{group.combinator === "and" ? "Every condition must hold" : "Any one condition is enough"}</span>
        </div>
        {onRemove ? (
          <Button variant="ghost" size="sm" onClick={onRemove} className="hover:text-danger">
            <Trash2 /> Remove group
          </Button>
        ) : null}
      </header>

      <ul className="flex flex-col">
        <AnimatePresence initial={false}>
          {group.children.map((child, index) => (
            <motion.li
              key={child.id}
              layout
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {index > 0 ? <Connector combinator={group.combinator} /> : null}
              {child.kind === "rule" ? (
                <CriteriaRule rule={child} canRemove={!isRoot || group.children.length > 1} />
              ) : (
                <CriteriaGroup group={child} depth={depth + 1} onRemove={() => removeNode(child.id)} />
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {issue ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {issue}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2 pt-1">
        <Button variant="secondary" size="sm" onClick={() => addRule(group.id)}>
          <Plus /> Add rule
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!canNest}
          onClick={() => addGroup(group.id)}
          title={canNest ? undefined : `Groups can be nested up to ${MAX_CRITERIA_DEPTH} levels`}
        >
          <FolderPlus /> Add {group.combinator === "and" ? "OR" : "AND"} group
        </Button>
      </div>
    </section>
  );
}
