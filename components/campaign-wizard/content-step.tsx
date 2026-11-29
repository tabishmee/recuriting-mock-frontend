"use client";

import { Info, Mail, Repeat, type LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { useId, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { CAMPAIGN_TYPES } from "@/config/campaign-types";
import { Card } from "@/components/ui/card";
import { Combobox } from "@/components/ui/combobox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Tooltip } from "@/components/ui/tooltip";
import type { CampaignFormValues } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { EmailTemplatePreview, InterestedQuestionsCard, SendingScheduleCard } from "./template-preview";
import type { WizardData } from "./wizard-config";

type EmailMode = CampaignFormValues["emailMode"];

const MODES: { value: EmailMode; icon: LucideIcon; title: string }[] = [
  { value: "single", icon: Mail, title: "One email" },
  { value: "sequence", icon: Repeat, title: "Email sequence" },
];

/** Two-option switch, the same height as the select beside it, with a sliding highlight. */
function ModeSwitch({ value, onChange }: { value: EmailMode; onChange: (mode: EmailMode) => void }) {
  const indicator = useId();
  return (
    <div role="radiogroup" aria-label="How this campaign emails people" className="inline-flex h-9 w-full items-center rounded-lg border border-border bg-surface-sunken p-0.5 md:w-auto">
      {MODES.map((mode) => {
        const selected = value === mode.value;
        return (
          <button
            key={mode.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(mode.value)}
            className={cn(
              "relative flex h-full flex-1 items-center justify-center gap-1.5 rounded-md px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 md:flex-none",
              selected ? "text-ink" : "text-ink-muted hover:text-ink",
            )}
          >
            {selected ? (
              <motion.span
                layoutId={indicator}
                transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
                className="absolute inset-0 rounded-md bg-surface shadow-card"
              />
            ) : null}
            <mode.icon aria-hidden className={cn("relative size-4", selected ? "text-accent" : "")} />
            <span className="relative">{mode.title}</span>
          </button>
        );
      })}
    </div>
  );
}

const MODE_HELP =
  "One email: the template you pick is sent once. Email sequence: the sequence decides how many emails go out, when, and which template each one uses. Follow-ups stop when someone answers, bounces or unsubscribes.";

/** Step 3: one email or a sequence, then exactly what recipients get (read only). */
export function ContentStep({ content }: Pick<WizardData, "content">) {
  const { control, formState, setValue } = useFormContext<CampaignFormValues>();
  const { errors } = formState;
  const [emailMode, templateId, dripSequenceId] = useWatch({ control, name: ["emailMode", "templateId", "dripSequenceId"] });
  const templateById = (id: string | undefined) => content.templates.find((item) => item.id === id);
  const sequence = emailMode === "sequence" ? content.dripSequences.find((item) => item.id === dripSequenceId) : undefined;
  const single = templateById(templateId);

  // What is actually sent: the one template, or each sequence step's own template.
  const previews =
    emailMode === "sequence"
      ? (sequence?.steps ?? []).map((step, index) => ({ label: step.label, template: templateById(step.templateId), key: `${index}` }))
      : [{ label: "Email", template: single, key: "0" }];
  const [picked, setPicked] = useState("0");
  const active = previews.find((preview) => preview.key === picked) ?? previews[0];
  // Questions belong to the template; shown read-only here and edited in Content → Email templates.
  const questionSet = content.questionSets.find((item) => item.id === active?.template?.interestedQuestionSetId);
  const schedule =
    emailMode === "sequence"
      ? sequence
        ? { name: sequence.name, steps: sequence.steps.map((step) => ({ ...step, detail: templateById(step.templateId)?.name })) }
        : null
      : single
        ? { name: "One email", steps: [{ label: "Email", delayDays: 0, detail: single.name }] }
        : null;

  const days = sequence?.steps.reduce((total, step) => total + step.delayDays, 0) ?? 0;
  const modeSummary =
    emailMode === "single"
      ? "Everyone gets one email. No follow-ups."
      : sequence
        ? `${sequence.steps.length} emails over ${days} days. Stops once someone answers.`
        : "A few emails over several days. Stops once someone answers.";

  const pickerLabel = useId();
  // Templates grouped by campaign type; each shows whether it asks questions after "I'm interested".
  const templateGroups = Object.entries(
    Object.groupBy(content.templates, (item) => CAMPAIGN_TYPES[item.campaignType].label),
  ).map(([label, items]) => ({
    label,
    options: (items ?? []).map((item) => {
      const asks = content.questionSets.find((set) => set.id === item.interestedQuestionSetId)?.questions.length;
      return { value: item.id, label: item.name, description: asks ? `Asks ${asks} ${asks === 1 ? "question" : "questions"}` : undefined };
    }),
  }));
  const sequenceGroups = [
    {
      label: "Sequences",
      options: content.dripSequences.map((item) => {
        const total = item.steps.reduce((sum, step) => sum + step.delayDays, 0);
        return { value: item.id, label: item.name, description: `${item.steps.length} ${item.steps.length === 1 ? "email" : "emails"} over ${total} days` };
      }),
    },
  ];

  const chooseMode = (mode: EmailMode) => {
    setValue("emailMode", mode, { shouldDirty: true });
    setPicked("0");
  };

  return (
    <div className="flex flex-col gap-5">
      <p className="flex items-center gap-2 rounded-lg border border-border bg-surface-muted px-4 py-2.5 text-sm text-ink-muted">
        <Info aria-hidden className="size-4 shrink-0 text-accent" />
        Saving doesn&apos;t send anything. After the campaign runs, use Send email on its Profiles tab to start sending.
      </p>

      <Card className="flex flex-col gap-x-6 gap-y-4 p-4 md:flex-row md:flex-wrap md:items-end">
        <div className="flex flex-col gap-1.5">
          <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
            Send as
            <Tooltip content={<span className="block max-w-72">{MODE_HELP}</span>}>
              <button type="button" aria-label={MODE_HELP} className="text-ink-subtle hover:text-ink">
                <Info aria-hidden className="size-3.5" />
              </button>
            </Tooltip>
          </span>
          <ModeSwitch value={emailMode} onChange={chooseMode} />
        </div>

        <div className="flex w-full flex-col gap-1.5 md:w-80">
          <span id={pickerLabel} className="text-sm font-medium text-ink">
            {emailMode === "single" ? "Email template" : "Email sequence"}
          </span>
          {emailMode === "single" ? (
            <Combobox
              aria-label="Email template"
              aria-invalid={Boolean(errors.templateId)}
              value={templateId}
              placeholder="Choose a template"
              searchPlaceholder="Search templates"
              onValueChange={(id) => setValue("templateId", id, { shouldDirty: true, shouldValidate: true })}
              groups={templateGroups}
            />
          ) : (
            <Combobox
              aria-label="Email sequence"
              aria-invalid={Boolean(errors.dripSequenceId)}
              value={dripSequenceId}
              placeholder="Choose a sequence"
              searchPlaceholder="Search sequences"
              onValueChange={(id) => {
                setValue("dripSequenceId", id, { shouldDirty: true, shouldValidate: true });
                setPicked("0");
                // The campaign keeps the sequence's first template as its own (used for reports and as a fallback).
                const first = content.dripSequences.find((item) => item.id === id)?.steps[0]?.templateId;
                if (first) setValue("templateId", first, { shouldDirty: true });
              }}
              groups={sequenceGroups}
            />
          )}
        </div>

        <p className="text-xs text-ink-muted md:flex-1 md:pb-2.5">
          {(emailMode === "single" ? errors.templateId?.message : errors.dripSequenceId?.message) ? (
            <span role="alert" className="font-medium text-danger">
              {emailMode === "single" ? errors.templateId?.message : errors.dripSequenceId?.message}
            </span>
          ) : (
            modeSummary
          )}
        </p>
      </Card>

      {/* Stretch: the email preview and the right column always end on the same line. */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <EmailTemplatePreview
          template={active?.template}
          tabs={
            previews.length > 1 && active ? (
              <SegmentedControl
                aria-label="Email in the sequence"
                size="sm"
                value={active.key}
                onValueChange={setPicked}
                options={previews.map((preview) => ({ value: preview.key, label: preview.label }))}
              />
            ) : undefined
          }
        />
        <div className="flex min-w-0 flex-col gap-5">
          <InterestedQuestionsCard template={active?.template} questionSet={questionSet} />
          <SendingScheduleCard className="flex-1" name={schedule?.name ?? null} steps={schedule?.steps ?? []} />
        </div>
      </div>
    </div>
  );
}
