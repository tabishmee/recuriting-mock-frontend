import { Megaphone, SlidersHorizontal, Sparkles, Users } from "lucide-react";
import { StatCard } from "@/components/status/stat-card";
import type { FilterPresetSummary } from "@/lib/data/filter-presets";
import { formatNumber } from "@/lib/utils/format";

// Two per row on phones, so the presets themselves stay near the top.
const TILE = "p-4 sm:p-5";

const poolOf = (preset: FilterPresetSummary) => preset.estimate.strong + preset.estimate.possible;

/** Headline numbers above the preset gallery. */
export function PresetStats({ presets }: { presets: FilterPresetSummary[] }) {
  const inUse = presets.filter((preset) => preset.usedIn.length > 0).length;
  const campaigns = new Set(presets.flatMap((preset) => preset.usedIn.map((campaign) => campaign.id))).size;
  const largest = presets.reduce<FilterPresetSummary | null>(
    (best, preset) => (!best || poolOf(preset) > poolOf(best) ? preset : best),
    null,
  );

  return (
    <div className="stagger-children mb-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard
        label="Saved presets"
        value={formatNumber(presets.length)}
        icon={SlidersHorizontal}
        tone="accent"
        hint="Reusable in any campaign"
        className={TILE}
      />
      <StatCard
        label="Presets in use"
        value={
          <>
            {formatNumber(inUse)}
            <span className="text-base font-medium text-ink-subtle"> / {formatNumber(presets.length)}</span>
          </>
        }
        icon={Sparkles}
        hint="Behind at least one campaign"
        className={TILE}
      />
      <StatCard
        label="Campaigns from presets"
        value={formatNumber(campaigns)}
        icon={Megaphone}
        hint="Criteria identical to a preset"
        className={TILE}
      />
      <StatCard
        label="Largest pool"
        value={largest ? formatNumber(poolOf(largest)) : "—"}
        icon={Users}
        tone="possible"
        className={TILE}
        hint={<span className="block truncate">{largest ? largest.name : "No presets yet"}</span>}
      />
    </div>
  );
}
