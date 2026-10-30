"use client";

import { Info } from "lucide-react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { CAMPAIGN_TYPES } from "@/config/campaign-types";
import { DripTimeline } from "@/components/content/drip-timeline";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import type { CampaignFormValues } from "@/lib/types";
import type { WizardData } from "./wizard-config";

export function ContentStep({ content }: Pick<WizardData, "content">) {
  const { control, formState } = useFormContext<CampaignFormValues>();
  const { errors } = formState;
  const [templateId, questionSetId, dripSequenceId] = useWatch({
    control,
    name: ["templateId", "questionSetId", "dripSequenceId"],
  });
  const template = content.templates.find((item) => item.id === templateId);
  const questionSet = content.questionSets.find((item) => item.id === questionSetId);
  const sequence = content.dripSequences.find((item) => item.id === dripSequenceId);

  return (
    <div className="flex flex-col gap-5">
      <p className="flex items-center gap-2 rounded-lg border border-possible/30 bg-possible-soft px-4 py-3 text-sm text-possible">
        <Info aria-hidden className="size-4 shrink-0" />
        Email sending is coming in a later phase. These choices are saved with the campaign.
      </p>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="flex flex-col gap-3 p-4">
          <Field id="templateId" label="Email template" error={errors.templateId?.message}>
            {(aria) => (
              <Controller
                control={control}
                name="templateId"
                render={({ field }) => (
                  <Select
                    {...aria}
                    placeholder="Choose a template"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={content.templates.map((item) => ({
                      value: item.id,
                      label: item.name,
                      description: CAMPAIGN_TYPES[item.campaignType].label,
                    }))}
                  />
                )}
              />
            )}
          </Field>
          {template ? (
            <p className="text-xs text-ink-muted">
              Subject: <span className="text-ink">{template.subject}</span>
            </p>
          ) : null}
        </Card>
        <Card className="flex flex-col gap-3 p-4">
          <Field id="questionSetId" label="Question set" error={errors.questionSetId?.message}>
            {(aria) => (
              <Controller
                control={control}
                name="questionSetId"
                render={({ field }) => (
                  <Select
                    {...aria}
                    placeholder="Choose a question set"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={content.questionSets.map((item) => ({ value: item.id, label: item.name }))}
                  />
                )}
              />
            )}
          </Field>
          {questionSet ? <p className="text-xs text-ink-muted">{questionSet.questionCount} questions</p> : null}
        </Card>
        <Card className="flex flex-col gap-3 p-4">
          <Field id="dripSequenceId" label="Drip sequence" error={errors.dripSequenceId?.message}>
            {(aria) => (
              <Controller
                control={control}
                name="dripSequenceId"
                render={({ field }) => (
                  <Select
                    {...aria}
                    placeholder="Choose a sequence"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={content.dripSequences.map((item) => ({ value: item.id, label: item.name }))}
                  />
                )}
              />
            )}
          </Field>
          {sequence ? <DripTimeline steps={sequence.steps} compact /> : null}
        </Card>
      </div>
    </div>
  );
}
