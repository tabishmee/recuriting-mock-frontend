import { filterPresetsApi, type Actor } from "@/lib/api/campaigns";
import { buildDescribeContext, ruleSubject, type DescribeContext } from "@/lib/matching/describe";
import { flattenRules } from "@/lib/matching/tree";
import type { MatchSummary } from "@/lib/matching/types";
import type { CampaignStatus, FilterPreset, FilterPresetFormValues } from "@/lib/types";
import { live, orNull } from "./live";
import { listSearchBoxes } from "./search-boxes";
import { getFieldLibrary } from "./settings";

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

type ApiSummary = Awaited<ReturnType<typeof filterPresetsApi.summary>>;

function toSummary(preset: ApiSummary, context: DescribeContext): FilterPresetSummary {
  const rules = flattenRules(preset.criteria);
  const required = rules.filter((rule) => rule.importance === "required").length;
  return {
    ...preset,
    requiredCount: required,
    preferredCount: rules.length - required,
    subjects: [...new Set(rules.map((rule) => ruleSubject(rule, context)))],
  };
}

async function describeContext(): Promise<DescribeContext> {
  const [fields, searchBoxes] = await Promise.all([getFieldLibrary(), listSearchBoxes()]);
  return buildDescribeContext(fields, searchBoxes);
}

/** Lightweight list for the criteria builder's "Load preset" menu. */
export async function listFilterPresets(): Promise<FilterPreset[]> {
  return live(() => filterPresetsApi.list());
}

export async function listFilterPresetSummaries(): Promise<FilterPresetSummary[]> {
  const [presets, context] = await Promise.all([live(() => filterPresetsApi.summaries()), describeContext()]);
  return presets.map((preset) => toSummary(preset, context));
}

export async function getFilterPresetSummary(id: string): Promise<FilterPresetSummary | null> {
  const [preset, context] = await Promise.all([orNull(() => filterPresetsApi.summary(id)), describeContext()]);
  return preset ? toSummary(preset, context) : null;
}

export async function getFilterPreset(id: string): Promise<FilterPreset | null> {
  return orNull(() => filterPresetsApi.get(id));
}

/** Creates a preset, or updates one when `id` is given. Null when the preset to update is gone. */
export async function saveFilterPreset(values: FilterPresetFormValues, options: { id?: string; actor: Actor }): Promise<FilterPreset | null> {
  if (!options.id) return filterPresetsApi.create(values, options.actor);
  const { id, actor } = options;
  return orNull(() => filterPresetsApi.update(id, values, actor));
}

export async function duplicateFilterPreset(id: string, actor: Actor): Promise<FilterPreset | null> {
  return orNull(() => filterPresetsApi.duplicate(id, actor));
}

/** Campaigns keep their own copy of the criteria, so deleting a preset never changes one. */
export async function deleteFilterPreset(id: string): Promise<boolean> {
  return (await orNull(async () => (await filterPresetsApi.remove(id), true))) ?? false;
}
