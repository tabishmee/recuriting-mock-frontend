"use client";

import { CalendarRange, Mail } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { CAMPAIGN_TYPES } from "@/config/campaign-types";
import { LogicSentence } from "@/components/criteria-builder/logic-sentence";
import { MatchEstimate } from "@/components/criteria-builder/match-estimate";
import { DetailSection } from "@/components/display/detail-section";
import { Card } from "@/components/ui/card";
import type { CampaignFormValues } from "@/lib/types";
import { formatDate, formatNumber } from "@/lib/utils/format";
import type { WizardData } from "./wizard-config";

/** Read-only summary before saving or running the campaign. */
export function ReviewStep({ data, onEditStep }: { data: WizardData; onEditStep: (index: number) => void }) {
  const { control } = useFormContext<CampaignFormValues>();
  const values = useWatch({ control });
  const criteria = useWatch({ control, name: "criteria" });
  const threshold = values.strongThreshold ?? data.threshold;
  const find = <T extends { id: string; name: string }>(items: T[], id?: string) =>
    items.find((item) => item.id === id)?.name ?? "Not chosen";

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col gap-6">
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-base font-semibold text-ink">Who qualifies</h3>
            <button type="button" onClick={() => onEditStep(1)} className="text-sm font-medium text-accent hover:underline">
              Edit criteria
            </button>
          </div>
          <LogicSentence criteria={criteria} fields={data.fields} searchBoxes={data.searchBoxes} />
          <p className="mt-3 text-xs text-ink-muted">
            Strong Match needs every Required criterion and at least {threshold}% of Preferred criteria
            {values.strongThreshold !== null ? " (custom for this campaign)" : ""}.
          </p>
        </Card>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <DetailSection
            title="Details"
            icon={CalendarRange}
            items={[
              { label: "Name", value: values.name, wide: true },
              { label: "Type", value: values.type ? CAMPAIGN_TYPES[values.type].label : null },
              { label: "Owner", value: find(data.owners, values.ownerId) },
              { label: "Starts", value: formatDate(values.startDate ?? null) },
              { label: "Ends", value: formatDate(values.endDate ?? null) },
              { label: "Target", value: `${formatNumber(values.targetCount ?? null)} profiles` },
              { label: "Strong threshold", value: `${threshold}%` },
              { label: "Description", value: values.description, wide: true },
            ]}
          />
          <DetailSection
            title="Content"
            icon={Mail}
            items={[
              { label: "Email template", value: find(data.content.templates, values.templateId), wide: true },
              { label: "Question set", value: find(data.content.questionSets, values.questionSetId), wide: true },
              { label: "Drip sequence", value: find(data.content.dripSequences, values.dripSequenceId), wide: true },
            ]}
          />
        </div>
      </div>
      <Card className="p-4 xl:sticky xl:top-4">
        <MatchEstimate criteria={criteria} threshold={threshold} />
      </Card>
    </div>
  );
}
