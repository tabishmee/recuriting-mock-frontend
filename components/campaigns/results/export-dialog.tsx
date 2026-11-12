"use client";

import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import type { ResultTab } from "@/lib/data/campaign-results";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

/** How many profiles each choice would export. `review` is left out where it isn't known. */
export type ExportCounts = { strong: number; possible: number; ncq: number; review?: number };

type ExportFormat = "csv" | "xlsx";

const FORMATS: { id: ExportFormat; label: string; hint: string; icon: typeof FileText }[] = [
  { id: "csv", label: "CSV", hint: "Opens anywhere", icon: FileText },
  { id: "xlsx", label: "Excel", hint: "Formatted .xlsx", icon: FileSpreadsheet },
];

function choices(counts: ExportCounts): { tab: ResultTab; label: string; hint: string; count: number }[] {
  return [
    { tab: "all", label: "All matched profiles", hint: "Strong and Possible together", count: counts.strong + counts.possible },
    { tab: "strong", label: "Strong Match only", hint: "Meet the Required criteria and the Preferred threshold", count: counts.strong },
    { tab: "possible", label: "Possible Match only", hint: "Meet the Required criteria, below the Preferred threshold", count: counts.possible },
    ...(counts.review === undefined
      ? []
      : [{ tab: "review" as const, label: "Needs review only", hint: "A Required value is missing; a person should check", count: counts.review }]),
    { tab: "ncq", label: "Not Currently Qualified", hint: "Fail a Required criterion, have no usable email, or are left out", count: counts.ncq },
  ];
}

const optionClassName = (selected: boolean) =>
  cn(
    "flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors duration-150",
    selected ? "border-accent bg-accent-soft" : "border-border hover:border-border-strong",
  );

/** One Export button: choose which profiles and which file type, then download. */
export function ExportDialog({ campaignId, counts, defaultTab = "all" }: { campaignId: string; counts: ExportCounts; defaultTab?: ResultTab }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<ResultTab>(defaultTab);
  const [format, setFormat] = useState<ExportFormat>("csv");
  const options = choices(counts);
  const selected = options.find((option) => option.tab === tab) ?? options[0];

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        // Start from the status the user is looking at.
        if (next) setTab(defaultTab);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">
          <Download /> Export
        </Button>
      </DialogTrigger>
      <DialogContent
        title="Export profiles"
        description="Choose which profiles to export. Each row includes the status, scores and the outcome of every criterion."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            {selected.count ? (
              <Button asChild variant="primary">
                <a href={`/api/campaigns/${campaignId}/export?format=${format}&tab=${selected.tab}`} download onClick={() => setOpen(false)}>
                  <Download /> Export {formatNumber(selected.count)} {selected.count === 1 ? "profile" : "profiles"}
                </a>
              </Button>
            ) : (
              <Button variant="primary" disabled>
                Nothing to export
              </Button>
            )}
          </>
        }
      >
        <div className="flex flex-col gap-5 overflow-y-auto p-5">
          <div role="radiogroup" aria-label="Profiles to export" className="flex flex-col gap-2">
            {options.map((option) => {
              const active = option.tab === selected.tab;
              return (
                <button key={option.tab} type="button" role="radio" aria-checked={active} onClick={() => setTab(option.tab)} className={optionClassName(active)}>
                  <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded-full border", active ? "border-accent" : "border-border-strong")}>
                    {active ? <span className="size-2 rounded-full bg-accent" /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink">{option.label}</span>
                    <span className="block text-xs text-ink-muted">{option.hint}</span>
                  </span>
                  <span className="text-sm font-medium text-ink tabular-nums">{formatNumber(option.count)}</span>
                </button>
              );
            })}
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-ink">File type</p>
            <div role="radiogroup" aria-label="File type" className="grid grid-cols-2 gap-2">
              {FORMATS.map((item) => {
                const active = item.id === format;
                const Icon = item.icon;
                return (
                  <button key={item.id} type="button" role="radio" aria-checked={active} onClick={() => setFormat(item.id)} className={optionClassName(active)}>
                    <Icon aria-hidden className={cn("size-4 shrink-0", active ? "text-accent" : "text-ink-muted")} />
                    <span>
                      <span className="block text-sm font-medium text-ink">{item.label}</span>
                      <span className="block text-xs text-ink-muted">{item.hint}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
