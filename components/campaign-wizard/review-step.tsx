"use client";

import { CalendarRange, Mail } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { CAMPAIGN_TYPES } from "@/config/campaign-types";
import { MatchingOptionsSummary } from "@/components/campaigns/matching-options-summary";
import { LogicSentence } from "@/components/criteria-builder/logic-sentence";
import { MatchEstimate } from "@/components/criteria-builder/match-estimate";
import { DetailSection } from "@/components/display/detail-section";
import { Card } from "@/components/ui/card";
import type { CampaignFormValues } from "@/lib/types";
import { formatDate, formatNumber } from "@/lib/utils/format";
import type { WizardData } from "./wizard-config";

/** Read-only summary before saving or running the campaign. */
type ReviewStepProps = { data: WizardData; onEditStep: (index: number) => void; campaignId?: string };

export function ReviewStep({ data, onEditStep, campaignId }: ReviewStepProps) {
  const { control } = useFormContext<CampaignFormValues>();
  const values = useWatch({ control });
  const [criteria, strongThreshold, includeMissingFields, excludeRecruited] = useWatch({
    control,
    name: ["criteria", "strongThreshold", "includeMissingFields", "excludeRecruited"],
  });
  const campaignNames = Object.fromEntries(data.recruitingCampaigns.map((campaign) => [campaign.id, campaign.name]));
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
          <MatchingOptionsSummary
            includeMissingFields={includeMissingFields}
            excludeRecruited={excludeRecruited}
            campaignNames={campaignNames}
            className="mt-4 border-t border-border pt-4"
          />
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
              {
                label: "Emails",
                value:
                  values.emailMode === "sequence"
                    ? (() => {
                        const sequence = data.content.dripSequences.find((item) => item.id === values.dripSequenceId);
                        return sequence ? `Email sequence · ${sequence.name} (${sequence.steps.length} emails)` : "—";
                      })()
                    : `One email · ${find(data.content.templates, values.templateId)}`,
                wide: true,
              },
              {
                label: "Questions after “I'm interested”",
                value: (() => {
                  const setId = data.content.templates.find((item) => item.id === values.templateId)?.interestedQuestionSetId;
                  const set = data.content.questionSets.find((item) => item.id === setId);
                  return set ? `${set.name} · ${set.questions.length} ${set.questions.length === 1 ? "question" : "questions"}` : "None";
                })(),
                wide: true,
              },
            ]}
          />
        </div>
      </div>
      <Card className="p-4 xl:sticky xl:top-4">
        <MatchEstimate
          settings={{ criteria, strongThreshold, includeMissingFields, excludeRecruited, campaignId }}
          defaultThreshold={data.threshold}
        />
      </Card>
    </div>
  );
}
