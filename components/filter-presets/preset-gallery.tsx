"use client";

import { Plus, Search, SlidersHorizontal } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useDeferredValue, useEffect, useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { useCan } from "@/components/auth/permissions-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { deleteFilterPresetAction, duplicateFilterPresetAction } from "@/lib/actions/filter-presets";
import type { FilterPresetSummary } from "@/lib/data/filter-presets";
import type { FieldDefinition, SearchBox } from "@/lib/types";
import { DeletePresetDialog } from "./delete-preset-dialog";
import { PresetCard } from "./preset-card";

type Usage = "all" | "used" | "unused";
type SortKey = "recent" | "name" | "pool" | "usage";

const USAGE_OPTIONS = [
  { value: "all", label: "All" },
  { value: "used", label: "In use" },
  { value: "unused", label: "Not used" },
] as const;

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recent", label: "Recently updated" },
  { value: "name", label: "Name (A–Z)" },
  { value: "pool", label: "Largest pool" },
  { value: "usage", label: "Most used" },
];

const SORTERS: Record<SortKey, (a: FilterPresetSummary, b: FilterPresetSummary) => number> = {
  recent: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  name: (a, b) => a.name.localeCompare(b.name),
  pool: (a, b) => b.estimate.strong + b.estimate.possible - (a.estimate.strong + a.estimate.possible),
  usage: (a, b) => b.usedIn.length - a.usedIn.length || b.updatedAt.localeCompare(a.updatedAt),
};

function matchesQuery(preset: FilterPresetSummary, query: string): boolean {
  if (!query) return true;
  const haystack = [preset.name, preset.description, preset.createdByName, ...preset.subjects].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

type PresetGalleryProps = {
  presets: FilterPresetSummary[];
  fields: FieldDefinition[];
  searchBoxes: SearchBox[];
  /** The preset that was just saved; its card is pointed out once. */
  highlightId: string | null;
};

/** Searchable, sortable grid of preset cards. */
export function PresetGallery({ presets, fields, searchBoxes, highlightId }: PresetGalleryProps) {
  const canManage = useCan("presets.manage");
  const canUse = useCan("campaigns.manage");
  const [query, setQuery] = useState("");
  const [usage, setUsage] = useState<Usage>("all");
  const [sort, setSort] = useState<SortKey>("recent");
  const [deleting, setDeleting] = useState<FilterPresetSummary | null>(null);
  const [, startTransition] = useTransition();
  // Deleted cards leave at once; the server list catches up behind them.
  const [visible, hide] = useOptimistic(presets, (current, id: string) => current.filter((preset) => preset.id !== id));
  const deferredQuery = useDeferredValue(query.trim());

  useEffect(() => {
    if (!highlightId) return;
    document.getElementById(`preset-${highlightId}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [highlightId]);

  const shown = visible
    .filter((preset) => usage === "all" || (usage === "used") === preset.usedIn.length > 0)
    .filter((preset) => matchesQuery(preset, deferredQuery))
    .sort(SORTERS[sort]);

  const duplicate = (preset: FilterPresetSummary) =>
    startTransition(async () => {
      const result = await duplicateFilterPresetAction(preset.id);
      if (result.ok) toast.success(`Created “${result.data.name}”`);
      else toast.error(result.error);
    });

  const confirmDelete = (preset: FilterPresetSummary) => {
    setDeleting(null);
    startTransition(async () => {
      hide(preset.id);
      const result = await deleteFilterPresetAction(preset.id);
      if (result.ok) toast.success(`Deleted “${preset.name}”`);
      else toast.error(result.error);
    });
  };

  if (presets.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
        <span aria-hidden className="mb-4 grid size-12 place-items-center rounded-xl bg-accent-soft text-accent">
          <SlidersHorizontal className="size-5" />
        </span>
        <h2 className="text-base font-semibold text-ink">No filter presets yet</h2>
        <p className="mt-1 max-w-sm text-sm text-ink-muted">
          Save criteria you use often, like “Active roofers in TX”, and start any campaign from them in one click.
        </p>
        {canManage ? (
          <Button asChild variant="primary" className="mt-5">
            <Link href="/filter-presets/new">
              <Plus /> Create your first preset
            </Link>
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <section aria-label="Saved presets">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative md:max-w-xs md:flex-1">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-subtle" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search presets, fields, owners…"
            aria-label="Search presets"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 md:ml-auto">
          <SegmentedControl aria-label="Filter by usage" size="sm" options={USAGE_OPTIONS} value={usage} onValueChange={setUsage} />
          <Select aria-label="Sort presets" value={sort} onValueChange={(next) => setSort(next as SortKey)} options={SORT_OPTIONS} className="w-44" />
        </div>
      </div>

      <p className="mb-3 text-xs text-ink-muted" aria-live="polite">
        Showing <span className="font-medium text-ink tabular-nums">{shown.length}</span> of {visible.length} presets
      </p>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-strong bg-surface px-6 py-12 text-center">
          <p className="text-sm font-medium text-ink">No presets match these filters</p>
          <Button
            variant="link"
            className="mt-1 text-sm"
            onClick={() => {
              setQuery("");
              setUsage("all");
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <motion.ul layout className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((preset, index) => (
              <motion.li
                key={preset.id}
                id={`preset-${preset.id}`}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1], delay: Math.min(index, 6) * 0.03 }}
                className="min-w-0"
              >
                <PresetCard
                  preset={preset}
                  fields={fields}
                  searchBoxes={searchBoxes}
                  highlighted={preset.id === highlightId}
                  onDuplicate={() => duplicate(preset)}
                  onDelete={() => setDeleting(preset)}
                  canManage={canManage}
                  canUse={canUse}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      <DeletePresetDialog preset={deleting} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
    </section>
  );
}
