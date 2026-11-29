import Link from "next/link";
import { CriteriaReadonly } from "@/components/campaigns/criteria-readonly";
import { LogicSentence } from "@/components/criteria-builder/logic-sentence";
import { ViewOnlyNote } from "@/components/feedback/no-access";
import { CampaignStatusBadge } from "@/components/status/status-badges";
import { StatusStackedBar } from "@/components/status/status-stacked-bar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { FilterPresetSummary } from "@/lib/data/filter-presets";
import { buildDescribeContext } from "@/lib/matching/describe";
import type { FieldDefinition, SearchBox } from "@/lib/types";
import { formatNumber } from "@/lib/utils/format";

type PresetReadonlyProps = { preset: FilterPresetSummary; fields: FieldDefinition[]; searchBoxes: SearchBox[] };

/** A preset for roles that can look but not edit: its criteria, who it finds and where it's used. */
export function PresetReadonly({ preset, fields, searchBoxes }: PresetReadonlyProps) {
  const { estimate } = preset;
  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Criteria</CardTitle>
            <CardDescription>
              {preset.requiredCount} Required and {preset.preferredCount} Preferred criteria.
            </CardDescription>
          </div>
          <ViewOnlyNote>View only</ViewOnlyNote>
        </CardHeader>
        <CardContent>
          <CriteriaReadonly node={preset.criteria} context={buildDescribeContext(fields, searchBoxes)} />
        </CardContent>
      </Card>
      <aside className="flex flex-col gap-4" aria-label="Preset summary">
        <Card className="p-4">
          <h2 className="mb-2 text-sm font-semibold text-ink">Logic in plain English</h2>
          <LogicSentence criteria={preset.criteria} fields={fields} searchBoxes={searchBoxes} />
        </Card>
        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold text-ink">Who it finds</h2>
          <dl className="mb-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-ink-muted">Strong</dt>
              <dd className="text-lg font-semibold text-strong tabular-nums">{formatNumber(estimate.strong)}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Possible</dt>
              <dd className="text-lg font-semibold text-possible tabular-nums">{formatNumber(estimate.possible)}</dd>
            </div>
          </dl>
          <StatusStackedBar counts={estimate} />
          <p className="mt-2 text-xs text-ink-muted">Out of {formatNumber(estimate.total)} profiles in the pool.</p>
        </Card>
        <Card className="p-4">
          <h2 className="mb-2 text-sm font-semibold text-ink">Used in campaigns</h2>
          {preset.usedIn.length ? (
            <ul className="flex flex-col gap-1.5">
              {preset.usedIn.map((campaign) => (
                <li key={campaign.id} className="flex items-center justify-between gap-2 text-sm">
                  <Link href={`/campaigns/${campaign.id}/criteria`} className="min-w-0 truncate font-medium text-ink hover:text-accent hover:underline">
                    {campaign.name}
                  </Link>
                  <CampaignStatusBadge status={campaign.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">No campaign uses this preset yet.</p>
          )}
        </Card>
      </aside>
    </div>
  );
}
