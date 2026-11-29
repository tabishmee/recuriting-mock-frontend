"use client";

import { ArrowRight, Copy, Megaphone, MoreHorizontal, Pencil, SlidersHorizontal, Trash2 } from "lucide-react";
import Link from "next/link";
import { LogicSentence } from "@/components/criteria-builder/logic-sentence";
import { StatusStackedBar } from "@/components/status/status-stacked-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip } from "@/components/ui/tooltip";
import type { FilterPresetSummary } from "@/lib/data/filter-presets";
import type { FieldDefinition, SearchBox } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatRelative } from "@/lib/utils/format";

const MAX_SUBJECTS = 4;

type PresetCardProps = {
  preset: FilterPresetSummary;
  fields: FieldDefinition[];
  searchBoxes: SearchBox[];
  highlighted: boolean;
  onDuplicate: () => void;
  onDelete: () => void;
  /** Edit, duplicate and delete (presets.manage). */
  canManage: boolean;
  /** Start a campaign from it (campaigns.manage). */
  canUse: boolean;
};

function Metric({ label, value, className }: { label: string; value: number; className?: string }) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-[11px] font-medium text-ink-muted">{label}</dt>
      <dd className={cn("text-lg leading-tight font-semibold tabular-nums", className)}>{formatNumber(value)}</dd>
    </div>
  );
}

function UsedIn({ usedIn }: { usedIn: FilterPresetSummary["usedIn"] }) {
  if (!usedIn.length) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-ink-subtle">
        <Megaphone aria-hidden className="size-3.5" /> Not used yet
      </span>
    );
  }
  const label = `Used in ${usedIn.length} campaign${usedIn.length === 1 ? "" : "s"}`;
  return (
    <Tooltip
      content={
        <ul className="space-y-0.5 py-0.5">
          {usedIn.map((campaign) => (
            <li key={campaign.id}>{campaign.name}</li>
          ))}
        </ul>
      }
    >
      <span tabIndex={0} className="inline-flex cursor-default items-center gap-1.5 rounded text-xs font-medium text-accent">
        <Megaphone aria-hidden className="size-3.5" /> {label}
        <span className="sr-only">: {usedIn.map((campaign) => campaign.name).join(", ")}</span>
      </span>
    </Tooltip>
  );
}

/** One saved preset: what it checks, how many profiles it finds, and where it's used. */
export function PresetCard({ preset, fields, searchBoxes, highlighted, onDuplicate, onDelete, canManage, canUse }: PresetCardProps) {
  const editHref = `/filter-presets/${preset.id}`;
  const extraSubjects = preset.subjects.length - MAX_SUBJECTS;
  const pool = preset.estimate.strong + preset.estimate.possible;

  return (
    <article
      aria-labelledby={`preset-${preset.id}-title`}
      className={cn(
        "group flex h-full flex-col rounded-xl border border-border bg-surface shadow-card transition-[transform,box-shadow,border-color] duration-200 ease-(--ease-emphasized) hover:-translate-y-0.5 hover:border-border-strong hover:shadow-pop",
        highlighted && "animate-highlight",
      )}
    >
      <div className="flex flex-1 flex-col gap-4 p-5">
        <header className="flex items-start gap-3">
          <span
            aria-hidden
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-lg transition-colors duration-200",
              preset.usedIn.length
                ? "bg-accent text-accent-foreground"
                : "bg-accent-soft text-accent group-hover:bg-accent group-hover:text-accent-foreground",
            )}
          >
            <SlidersHorizontal className="size-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 id={`preset-${preset.id}-title`} className="text-[15px] leading-snug font-semibold text-ink">
              <Link href={editHref} className="rounded-sm hover:text-accent focus-visible:outline-accent">
                {preset.name}
              </Link>
            </h3>
            <p className="mt-0.5 truncate text-xs text-ink-muted">
              Updated {formatRelative(preset.updatedAt)} · {preset.createdByName}
            </p>
          </div>
          {canManage || canUse ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${preset.name}`} className="-mt-1 -mr-2">
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                {canManage ? (
                  <DropdownMenuItem asChild>
                    <Link href={editHref}>
                      <Pencil /> Edit preset
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                {canUse ? (
                  <DropdownMenuItem asChild>
                    <Link href={`/campaigns/new?preset=${preset.id}`}>
                      <Megaphone /> Use in new campaign
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                {canManage ? (
                  <>
                    <DropdownMenuItem onSelect={onDuplicate}>
                      <Copy /> Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem tone="danger" onSelect={onDelete}>
                      <Trash2 /> Delete
                    </DropdownMenuItem>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </header>

        {preset.description ? (
          <p className="line-clamp-2 text-sm leading-6 text-ink-muted">{preset.description}</p>
        ) : null}

        <div className="rounded-lg border border-border bg-surface-muted px-3 py-2.5">
          <p className="mb-1 text-[11px] font-semibold tracking-wider text-ink-subtle uppercase">Logic</p>
          <LogicSentence
            criteria={preset.criteria}
            fields={fields}
            searchBoxes={searchBoxes}
            className="line-clamp-3 text-[13px] leading-6"
          />
        </div>

        <ul className="flex flex-wrap gap-1.5" aria-label="Fields checked">
          {preset.subjects.slice(0, MAX_SUBJECTS).map((subject) => (
            <li key={subject}>
              <Badge tone="outline">{subject}</Badge>
            </li>
          ))}
          {extraSubjects > 0 ? (
            <li>
              <Badge tone="neutral">+{extraSubjects} more</Badge>
            </li>
          ) : null}
        </ul>

        <div className="mt-auto flex flex-col gap-2.5">
          <dl className="grid grid-cols-3 gap-3">
            <Metric label="Strong" value={preset.estimate.strong} className="text-strong" />
            <Metric label="Possible" value={preset.estimate.possible} className="text-possible" />
            <Metric label="Rules" value={preset.requiredCount + preset.preferredCount} className="text-ink" />
          </dl>
          <StatusStackedBar counts={preset.estimate} />
          <p className="text-[11px] text-ink-muted">
            <span className="font-medium text-ink tabular-nums">{formatNumber(pool)}</span> of{" "}
            {formatNumber(preset.estimate.total)} profiles in the pool · {preset.requiredCount} Required,{" "}
            {preset.preferredCount} Preferred
          </p>
        </div>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-border px-5 py-3">
        <UsedIn usedIn={preset.usedIn} />
        {canUse ? (
          <Button asChild variant="ghost" size="sm" className="-mr-2 text-accent hover:text-accent">
            <Link href={`/campaigns/new?preset=${preset.id}`}>
              Use in campaign
              <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </Button>
        ) : null}
      </footer>
    </article>
  );
}
