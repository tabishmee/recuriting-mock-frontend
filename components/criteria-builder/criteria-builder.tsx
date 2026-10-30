"use client";

import { FolderOpen } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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
import { flattenRules } from "@/lib/matching/tree";
import type { CriteriaGroup as Group, CriteriaTemplate, FieldDefinition, SearchBox } from "@/lib/types";
import { formatDate } from "@/lib/utils/format";
import { BuilderProvider } from "./builder-context";
import { CriteriaGroup } from "./criteria-group";
import { SaveTemplateDialog } from "./save-template-dialog";
import { cloneWithNewIds } from "./tree-ops";

export type CriteriaBuilderProps = {
  value: Group;
  onChange: (next: Group) => void;
  fields: FieldDefinition[];
  searchBoxes: SearchBox[];
  templates: CriteriaTemplate[];
  showErrors: boolean;
};

/** Nested AND/OR criteria editor with reusable templates. */
export function CriteriaBuilder({ value, onChange, fields, searchBoxes, templates, showErrors }: CriteriaBuilderProps) {
  const [savedTemplates, setSavedTemplates] = useState(templates);
  const valid = criteriaSchema.safeParse(value).success;
  const rules = flattenRules(value);
  const required = rules.filter((rule) => rule.importance === "required").length;

  const load = (template: CriteriaTemplate) => {
    onChange(cloneWithNewIds(template.criteria));
    toast.success(`Loaded “${template.name}”`);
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
                  <FolderOpen /> Load template
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-72">
                <DropdownMenuLabel>Criteria templates</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {savedTemplates.length === 0 ? (
                  <p className="px-2 py-3 text-xs text-ink-muted">No saved templates yet.</p>
                ) : null}
                {savedTemplates.map((template) => (
                  <DropdownMenuItem key={template.id} onSelect={() => load(template)} className="flex-col items-start gap-0">
                    <span className="font-medium">{template.name}</span>
                    <span className="text-xs text-ink-muted">Saved {formatDate(template.createdAt)}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <SaveTemplateDialog
              criteria={value}
              disabled={!valid}
              onSaved={(template) => setSavedTemplates((current) => [template, ...current])}
            />
          </div>
        </div>
        <div className="p-4">
          <CriteriaGroup group={value} depth={1} />
        </div>
      </div>
    </BuilderProvider>
  );
}
