import { buildDescribeContext, ruleSubject } from "@/lib/matching/describe";
import { cloneWithNewIds, criteriaSignature, flattenRules } from "@/lib/matching/tree";
import type { MatchSummary } from "@/lib/matching/types";
import { createMockId, type MockDatabase } from "@/lib/mock/store";
import type { CampaignStatus, FilterPreset, FilterPresetFormValues } from "@/lib/types";
import { now } from "@/lib/utils/clock";
import { readDb, writeDb } from "./db";
import { summarize } from "./matching-service";

export type PresetUsage = { id: string; name: string; status: CampaignStatus };

/** A preset plus everything the gallery card shows about it. */
export type FilterPresetSummary = FilterPreset & {
  createdByName: string;
  requiredCount: number;
  preferredCount: number;
  /** Distinct fields and search boxes the preset checks, in order. */
  subjects: string[];
  /** Matching profiles with the default threshold and no campaign options. */
  estimate: MatchSummary;
  /** Campaigns whose criteria are exactly this preset's logic. */
  usedIn: PresetUsage[];
};

const byRecent = (a: FilterPreset, b: FilterPreset) => b.updatedAt.localeCompare(a.updatedAt);

function usage(db: MockDatabase, preset: FilterPreset): PresetUsage[] {
  const signature = criteriaSignature(preset.criteria);
  return db.campaigns
    .filter((campaign) => criteriaSignature(campaign.criteria) === signature)
    .map(({ id, name, status }) => ({ id, name, status }));
}

function toSummary(db: MockDatabase, preset: FilterPreset): FilterPresetSummary {
  const context = buildDescribeContext(db.fields, db.searchBoxes);
  const rules = flattenRules(preset.criteria);
  const required = rules.filter((rule) => rule.importance === "required").length;
  return {
    ...preset,
    createdByName: db.users.find((user) => user.id === preset.createdBy)?.name ?? "Unknown",
    requiredCount: required,
    preferredCount: rules.length - required,
    subjects: [...new Set(rules.map((rule) => ruleSubject(rule, context)))],
    estimate: summarize(db, preset.criteria),
    usedIn: usage(db, preset),
  };
}

/** Lightweight list for the criteria builder's "Load preset" menu. */
export async function listFilterPresets(): Promise<FilterPreset[]> {
  return readDb((db) => [...db.filterPresets].sort(byRecent));
}

export async function listFilterPresetSummaries(): Promise<FilterPresetSummary[]> {
  return readDb((db) => [...db.filterPresets].sort(byRecent).map((preset) => toSummary(db, preset)));
}

export async function getFilterPresetSummary(id: string): Promise<FilterPresetSummary | null> {
  return readDb((db) => {
    const preset = db.filterPresets.find((candidate) => candidate.id === id);
    return preset ? toSummary(db, preset) : null;
  });
}

export async function getFilterPreset(id: string): Promise<FilterPreset | null> {
  return readDb((db) => db.filterPresets.find((preset) => preset.id === id) ?? null);
}

/** Creates a preset, or updates one when `id` is given. Null when the preset to update is gone. */
export async function saveFilterPreset(
  values: FilterPresetFormValues,
  options: { id?: string; createdBy: string },
): Promise<FilterPreset | null> {
  return writeDb((db) => {
    const timestamp = now().toISOString();
    if (options.id) {
      const existing = db.filterPresets.find((preset) => preset.id === options.id);
      if (!existing) return null;
      Object.assign(existing, values, { updatedAt: timestamp });
      return existing;
    }
    const preset: FilterPreset = {
      ...values,
      id: createMockId("fp"),
      createdBy: options.createdBy,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    db.filterPresets = [preset, ...db.filterPresets];
    return preset;
  });
}

export async function duplicateFilterPreset(id: string, createdBy: string): Promise<FilterPreset | null> {
  return writeDb((db) => {
    const source = db.filterPresets.find((preset) => preset.id === id);
    if (!source) return null;
    const timestamp = now().toISOString();
    const copy: FilterPreset = {
      ...source,
      id: createMockId("fp"),
      name: `${source.name} (copy)`.slice(0, 80),
      criteria: cloneWithNewIds(source.criteria),
      createdBy,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    db.filterPresets = [copy, ...db.filterPresets];
    return copy;
  });
}

/** Campaigns keep their own copy of the criteria, so deleting a preset never changes one. */
export async function deleteFilterPreset(id: string): Promise<boolean> {
  return writeDb((db) => {
    const before = db.filterPresets.length;
    db.filterPresets = db.filterPresets.filter((preset) => preset.id !== id);
    return db.filterPresets.length < before;
  });
}
