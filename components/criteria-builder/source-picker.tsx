"use client";

import { useMemo } from "react";
import { Combobox } from "@/components/ui/combobox";
import type { SelectOptionGroup } from "@/components/ui/select";
import type { RuleSource } from "@/lib/types";
import { useBuilder } from "./builder-context";

const encode = (source: RuleSource) =>
  source.type === "field" ? (source.fieldKey ? `field:${source.fieldKey}` : "") : `box:${source.searchBoxId}`;

function decode(value: string): RuleSource {
  const [type, ...rest] = value.split(":");
  const key = rest.join(":");
  return type === "box" ? { type: "search_box", searchBoxId: key } : { type: "field", fieldKey: key };
}

/** Field library (grouped by section) plus Search Boxes, in one picker. */
export function SourcePicker({
  source,
  onChange,
  invalid,
}: {
  source: RuleSource;
  onChange: (next: RuleSource) => void;
  invalid: boolean;
}) {
  const { fields, searchBoxes } = useBuilder();

  const groups = useMemo<SelectOptionGroup[]>(() => {
    const bySection = new Map<string, SelectOptionGroup>();
    for (const field of fields) {
      const group = bySection.get(field.section) ?? { label: field.section, options: [] };
      group.options.push({ value: `field:${field.key}`, label: field.label });
      bySection.set(field.section, group);
    }
    const boxes: SelectOptionGroup = {
      label: "Search boxes",
      options: searchBoxes.map((box) => ({
        value: `box:${box.id}`,
        label: `${box.name} (search box)`,
        description: box.terms.join(", "),
      })),
    };
    return [...(boxes.options.length ? [boxes] : []), ...bySection.values()];
  }, [fields, searchBoxes]);

  return (
    <Combobox
      aria-label="Field or search box"
      aria-invalid={invalid || undefined}
      placeholder="Choose a field…"
      searchPlaceholder="Search fields and search boxes…"
      value={encode(source)}
      onValueChange={(value) => onChange(decode(value))}
      groups={groups}
      className="w-full"
    />
  );
}
