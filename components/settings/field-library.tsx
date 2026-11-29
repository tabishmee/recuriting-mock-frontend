"use client";

import { Search, SearchX, X } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { controlClassName } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { FieldDefinition, FieldType } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { FieldFilterableSwitch } from "./field-filterable-switch";

const TYPE_LABELS: Record<FieldType, string> = {
  text: "Text",
  enum: "Single choice",
  multi: "Multiple choice",
  number: "Number",
  date: "Date",
  boolean: "Yes / No",
};

type Show = "all" | "on" | "off";

/** Case- and spacing-insensitive text for matching ("verification link" finds "verificationLink"). */
const normalize = (value: string) => value.toLowerCase().replace(/[\s_.-]+/g, "");

/** Every profile field, grouped by section, with search and an in-filters toggle per field. */
export function FieldLibrary({ fields }: { fields: FieldDefinition[] }) {
  const [query, setQuery] = useState("");
  const [show, setShow] = useState<Show>("all");
  const deferred = useDeferredValue(query);

  const sections = useMemo(() => {
    const terms = deferred.trim().split(/\s+/).filter(Boolean).map(normalize);
    const matches = fields.filter((field) => {
      if (show === "on" && !field.filterable) return false;
      if (show === "off" && field.filterable) return false;
      if (!terms.length) return true;
      const haystack = normalize(`${field.label} ${field.key} ${field.section} ${TYPE_LABELS[field.type]}`);
      return terms.every((term) => haystack.includes(term));
    });
    return [...Map.groupBy(matches, (field: FieldDefinition) => field.section).entries()];
  }, [fields, deferred, show]);

  const shown = sections.reduce((sum, [, items]) => sum + items.length, 0);
  const inFilters = fields.filter((field) => field.filterable).length;
  const filtered = query.trim() !== "" || show !== "all";

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-ink-muted">
        {fields.length} profile fields across the 8 tables synced from Zoho Analytics, {inFilters} of them usable in filters. Turn off a field to hide it
        from filters and the criteria builder; existing campaigns keep working.
      </p>

      <div className="sticky top-0 z-10 -mx-1 flex flex-col gap-3 bg-background/95 px-1 py-2 backdrop-blur-sm sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && setQuery("")}
            placeholder="Search fields, keys or sections"
            aria-label="Search fields"
            className={cn(controlClassName, "h-9 pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden")}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-ink-subtle hover:bg-surface-sunken hover:text-ink"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          ) : null}
        </div>
        <SegmentedControl
          aria-label="Which fields to show"
          size="sm"
          value={show}
          onValueChange={setShow}
          options={[
            { value: "all", label: "All" },
            { value: "on", label: "In filters" },
            { value: "off", label: "Hidden" },
          ]}
        />
        <p aria-live="polite" className="text-xs text-ink-muted tabular-nums sm:ml-auto">
          {filtered ? `${shown} of ${fields.length} fields` : `${fields.length} fields`}
        </p>
      </div>

      {sections.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 px-6 py-12 text-center">
          <SearchX aria-hidden className="size-6 text-ink-subtle" />
          <p className="text-sm font-medium text-ink">No fields match{query.trim() ? ` “${query.trim()}”` : ""}</p>
          <p className="text-xs text-ink-muted">Try a shorter word, or search by section or field key.</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-2"
            onClick={() => {
              setQuery("");
              setShow("all");
            }}
          >
            Clear search
          </Button>
        </Card>
      ) : (
        sections.map(([section, items]) => (
          <Card key={section} className="overflow-hidden">
            <h2 className="border-b border-border px-5 py-3 text-base font-semibold text-ink">
              {section} <span className="text-sm font-normal text-ink-muted">· {items.length}</span>
            </h2>
            <Table aria-label={`${section} fields`}>
              <TableHeader>
                <TableRow>
                  <TableHead className="sm:w-1/2">Field</TableHead>
                  <TableHead className="max-sm:hidden">Type</TableHead>
                  <TableHead className="max-sm:hidden">Key</TableHead>
                  <TableHead className="text-right">
                    <span className="max-sm:hidden">Usable in filters</span>
                    <span className="sm:hidden">In filters</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((field) => (
                  <TableRow key={field.key} className="hover:bg-surface-muted">
                    <TableCell className="font-medium">
                      {field.label}
                      {field.derived ? (
                        <Badge tone="accent" className="ml-2">
                          Derived
                        </Badge>
                      ) : null}
                      {/* On phones the type and key sit under the name instead of in their own columns. */}
                      <span className="mt-0.5 block text-xs font-normal text-ink-muted sm:hidden">
                        {TYPE_LABELS[field.type]} · <span className="font-mono">{field.key}</span>
                      </span>
                    </TableCell>
                    <TableCell className="text-ink-muted max-sm:hidden">{TYPE_LABELS[field.type]}</TableCell>
                    <TableCell className="font-mono text-xs text-ink-muted max-sm:hidden">{field.key}</TableCell>
                    <TableCell className="text-right">
                      <FieldFilterableSwitch fieldKey={field.key} label={field.label} filterable={field.filterable} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        ))
      )}
    </div>
  );
}
