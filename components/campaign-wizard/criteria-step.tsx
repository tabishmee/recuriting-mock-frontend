"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import { CriteriaBuilder } from "@/components/criteria-builder/criteria-builder";
import { LogicSentence } from "@/components/criteria-builder/logic-sentence";
import { MatchEstimate } from "@/components/criteria-builder/match-estimate";
import { Card } from "@/components/ui/card";
import type { CampaignFormValues } from "@/lib/types";
import { MatchingOptions } from "./matching-options";
import type { WizardData } from "./wizard-config";

type CriteriaStepProps = Pick<WizardData, "fields" | "searchBoxes" | "presets" | "recruitingCampaigns" | "threshold"> & {
  showErrors: boolean;
  campaignId?: string;
};

export function CriteriaStep(props: CriteriaStepProps) {
  const { fields, searchBoxes, presets, recruitingCampaigns, threshold, showErrors, campaignId } = props;
  const { control } = useFormContext<CampaignFormValues>();
  const [criteria, strongThreshold, includeMissingFields, excludeRecruited] = useWatch({
    control,
    name: ["criteria", "strongThreshold", "includeMissingFields", "excludeRecruited"],
  });

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0">
        <Controller
          control={control}
          name="criteria"
          render={({ field }) => (
            <CriteriaBuilder
              value={field.value}
              onChange={field.onChange}
              fields={fields}
              searchBoxes={searchBoxes}
              presets={presets}
              showErrors={showErrors}
            />
          )}
        />
        <MatchingOptions recruitingCampaigns={recruitingCampaigns} />
      </div>
      <aside className="flex flex-col gap-4 xl:sticky xl:top-4" aria-label="Criteria preview">
        <Card className="p-4">
          <h3 className="mb-2 text-sm font-semibold text-ink">Logic in plain English</h3>
          <LogicSentence criteria={criteria} fields={fields} searchBoxes={searchBoxes} />
        </Card>
        <Card className="p-4">
          <MatchEstimate
            settings={{ criteria, strongThreshold, includeMissingFields, excludeRecruited, campaignId }}
            defaultThreshold={threshold}
          />
        </Card>
      </aside>
    </div>
  );
}
