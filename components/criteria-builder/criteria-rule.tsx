"use client";

import { Copy, Trash2 } from "lucide-react";
import { OPERATORS } from "@/config/operators";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Tooltip } from "@/components/ui/tooltip";
import type { CriteriaRule as Rule, Importance } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { useBuilder } from "./builder-context";
import { SourcePicker } from "./source-picker";
import { operatorsFor, withOperator, withSource } from "./tree-ops";
import { ValueInput } from "./value-input";

const IMPORTANCE_OPTIONS = [
  { value: "required", label: "Required" },
  { value: "preferred", label: "Preferred" },
] as const satisfies readonly { value: Importance; label: string }[];

/** One rule: source, operator, value, Required/Preferred, and row actions. */
export function CriteriaRule({ rule, canRemove }: { rule: Rule; canRemove: boolean }) {
  const { fields, issues, updateNode, removeNode, duplicateNode } = useBuilder();
  const issue = issues.get(rule.id);
  const fieldKey = rule.source.type === "field" ? rule.source.fieldKey : null;
  const field = fieldKey ? fields.find((candidate) => candidate.key === fieldKey) : undefined;
  const operators = operatorsFor(rule.source, fields);
  const update = (next: Rule) => updateNode(rule.id, () => next);
  const preferred = rule.importance === "preferred";

  return (
    <div
      className={cn(
        "rounded-lg border bg-surface p-3 transition-colors duration-150",
        issue ? "border-danger/60" : "border-border hover:border-border-strong",
      )}
    >
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,1.4fr)]">
        <SourcePicker
          source={rule.source}
          invalid={Boolean(issue) && !operators.length}
          onChange={(source) => update(withSource(rule, source, fields))}
        />
        <Select
          aria-label="Operator"
          value={rule.operator}
          disabled={!operators.length}
          placeholder="Operator"
          onValueChange={(value) => {
            const operator = operators.find((candidate) => candidate === value);
            if (operator) update(withOperator(rule, operator));
          }}
          options={operators.map((operator) => ({ value: operator, label: OPERATORS[operator].label }))}
        />
        <ValueInput rule={rule} field={field} invalid={Boolean(issue)} onChange={(value) => update({ ...rule, value })} />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SegmentedControl
            aria-label="Importance"
            size="sm"
            value={rule.importance}
            options={IMPORTANCE_OPTIONS}
            onValueChange={(importance) => update({ ...rule, importance })}
          />
          <span className="hidden text-xs text-ink-muted sm:inline">
            {preferred ? "Counts toward the Strong Match score" : "Must be met to qualify"}
          </span>
        </div>
        <div className="flex items-center">
          <Tooltip content="Duplicate rule">
            <Button variant="ghost" size="icon-sm" aria-label="Duplicate rule" onClick={() => duplicateNode(rule.id)}>
              <Copy />
            </Button>
          </Tooltip>
          <Tooltip content="Remove rule">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Remove rule"
              disabled={!canRemove}
              onClick={() => removeNode(rule.id)}
              className="hover:text-danger"
            >
              <Trash2 />
            </Button>
          </Tooltip>
        </div>
      </div>
      {issue ? (
        <p role="alert" className="mt-2 text-xs font-medium text-danger">
          {issue}
        </p>
      ) : null}
    </div>
  );
}
