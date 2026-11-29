"use client";

import { FolderOpen, Settings2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useCan } from "@/components/auth/permissions-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { criteriaSchema } from "@/lib/schemas/criteria";
import { cloneWithNewIds, flattenRules } from "@/lib/matching/tree";
import type { CriteriaGroup as Group, FieldDefinition, FilterPreset, SearchBox } from "@/lib/types";
import { formatDate } from "@/lib/utils/format";
import { BuilderProvider } from "./builder-context";
import { CriteriaGroup } from "./criteria-group";
import { SavePresetDialog } from "./save-preset-dialog";

export type CriteriaBuilderProps = {
  value: Group;
  onChange: (next: Group) => void;
  fields: FieldDefinition[];
  searchBoxes: SearchBox[];
  presets: FilterPreset[];
  showErrors: boolean;
  /** Offer "Save as preset". Off where the builder already edits a preset. */
  canSavePreset?: boolean;
};

/** Nested AND/OR criteria editor that loads and saves filter presets. */
export function CriteriaBuilder(props: CriteriaBuilderProps) {
  const { value, onChange, fields, searchBoxes, presets, showErrors, canSavePreset: offerSave = true } = props;
  const canSavePreset = useCan("presets.manage") && offerSave;
  const [savedPresets, setSavedPresets] = useState(presets);
  const valid = criteriaSchema.safeParse(value).success;
  const rules = flattenRules(value);
  const required = rules.filter((rule) => rule.importance === "required").length;

  const load = (preset: FilterPreset) => {
    onChange(cloneWithNewIds(preset.criteria));
    toast.success(`Loaded “${preset.name}”`);
  };

  return (
    <BuilderProvider value={value} onChange={onChange} fields={fields} searchBoxes={searchBoxes} showErrors={showErrors}>
      <div className="rounded-lg border border-border bg-surface shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <p className="text-sm text-ink-muted">
            <span className="font-medium text-ink tabular-nums">{required}</span> Required ·{" "}
            <span className="font-medium text-ink tabular-nums">{rules.length - required}</span> Preferred
          </p>
          <div className="flex items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <FolderOpen /> Load preset
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-80 w-72 overflow-y-auto">
                <DropdownMenuLabel>Filter presets</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {savedPresets.length === 0 ? (
                  <p className="px-2 py-3 text-xs text-ink-muted">No saved presets yet.</p>
                ) : null}
                {savedPresets.map((preset) => (
                  <DropdownMenuItem key={preset.id} onSelect={() => load(preset)} className="flex-col items-start gap-0">
                    <span className="font-medium">{preset.name}</span>
                    <span className="text-xs text-ink-muted">Updated {formatDate(preset.updatedAt)}</span>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/filter-presets" target="_blank">
                    <Settings2 /> Manage presets
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {canSavePreset ? (
              <SavePresetDialog
                criteria={value}
                disabled={!valid}
                onSaved={(preset) => setSavedPresets((current) => [preset, ...current])}
              />
            ) : null}
          </div>
        </div>
        <div className="p-4">
          <CriteriaGroup group={value} depth={1} />
        </div>
      </div>
    </BuilderProvider>
  );
}
