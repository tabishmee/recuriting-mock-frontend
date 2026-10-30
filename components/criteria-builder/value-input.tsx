"use client";

import { TagInput } from "@/components/forms/tag-input";
import { Input } from "@/components/ui/input";
import { MultiSelect } from "@/components/ui/multi-select";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { CriteriaRule, FieldDefinition, RuleValue } from "@/lib/types";
import { toOptions } from "@/lib/utils/enum";

type ValueInputProps = {
  rule: CriteriaRule;
  field: FieldDefinition | undefined;
  onChange: (value: RuleValue) => void;
  invalid: boolean;
};

const BOOLEAN_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
] as const;

/** Renders the input that fits the operator's value kind and the field type. */
export function ValueInput({ rule, field, onChange, invalid }: ValueInputProps) {
  const { value } = rule;
  const label = `Value for ${field?.label ?? "rule"}`;

  switch (value.kind) {
    case "none":
      return <p className="flex h-9 items-center text-xs text-ink-muted">No value needed</p>;
    case "boolean":
      return (
        <SegmentedControl
          aria-label={label}
          value={value.value ? "yes" : "no"}
          options={BOOLEAN_OPTIONS}
          onValueChange={(next) => onChange({ kind: "boolean", value: next === "yes" })}
        />
      );
    case "number":
      return (
        <Input
          type="number"
          inputMode="numeric"
          aria-label={label}
          aria-invalid={invalid || undefined}
          placeholder="Enter a number"
          value={value.value ?? ""}
          onChange={(event) =>
            onChange({ kind: "number", value: event.target.value === "" ? null : event.target.valueAsNumber })
          }
        />
      );
    case "date":
      return (
        <Input
          type="date"
          aria-label={label}
          aria-invalid={invalid || undefined}
          value={value.value}
          onChange={(event) => onChange({ kind: "date", value: event.target.value })}
        />
      );
    case "list":
      return field?.options?.length ? (
        <MultiSelect
          label={field.label}
          aria-invalid={invalid || undefined}
          placeholder="Choose values…"
          options={toOptions(field.options)}
          value={value.values}
          onValueChange={(values) => onChange({ kind: "list", values })}
        />
      ) : (
        <TagInput
          aria-label={label}
          aria-invalid={invalid || undefined}
          placeholder="Type a term, press Enter"
          value={value.values}
          onChange={(values) => onChange({ kind: "list", values })}
        />
      );
  }
}
