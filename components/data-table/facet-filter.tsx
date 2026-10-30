"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MultiSelect } from "@/components/ui/multi-select";
import type { SelectOption } from "@/components/ui/select";
import { useSharedUrlState } from "./url-state-context";

/** Structured, URL-bound multi-select filter for a table toolbar. */
export function FacetFilter({ param, label, options }: { param: string; label: string; options: SelectOption[] }) {
  const { getList, setParams } = useSharedUrlState();
  return (
    <MultiSelect
      variant="filter"
      label={label}
      options={options}
      value={getList(param)}
      onValueChange={(next) => setParams({ [param]: next })}
    />
  );
}

/** Clears every listed filter param at once; hidden when none are active. */
export function ResetFilters({ params }: { params: string[] }) {
  const { getList, setParams } = useSharedUrlState();
  if (!params.some((param) => getList(param).length)) return null;
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setParams(Object.fromEntries(params.map((param) => [param, null])))}
    >
      Reset <X />
    </Button>
  );
}
