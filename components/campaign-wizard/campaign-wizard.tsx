"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { saveCampaignAction } from "@/lib/actions/campaigns";
import { campaignFormSchema } from "@/lib/schemas/campaign";
import type { CampaignFormValues } from "@/lib/types";
import { ContentStep } from "./content-step";
import { CriteriaStep } from "./criteria-step";
import { DetailsStep } from "./details-step";
import { ReviewStep } from "./review-step";
import { WIZARD_STEPS, type WizardData } from "./wizard-config";
import { WizardFooter } from "./wizard-footer";
import { WizardStepper } from "./wizard-stepper";

type CampaignWizardProps = {
  data: WizardData;
  defaultValues: CampaignFormValues;
  campaignId?: string;
  initialStep?: number;
};

/** Four-step create/edit flow. One form; each step validates only its own fields. */
export function CampaignWizard({ data, defaultValues, campaignId, initialStep = 0 }: CampaignWizardProps) {
  const router = useRouter();
  const isEdit = Boolean(campaignId);
  const [step, setStep] = useState(initialStep);
  const [reached, setReached] = useState(isEdit ? WIZARD_STEPS.length - 1 : initialStep);
  const [direction, setDirection] = useState(1);
  const [attempted, setAttempted] = useState<Set<number>>(new Set());
  const [saving, startSaving] = useTransition();

  const form = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues,
    mode: "onTouched",
  });

  const goTo = (index: number) => {
    setDirection(index > step ? 1 : -1);
    setStep(index);
    document.getElementById("main-content")?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = async () => {
    setAttempted((current) => new Set(current).add(step));
    const fields = WIZARD_STEPS[step].fields;
    const valid = await form.trigger([...fields], { shouldFocus: true });
    if (!valid) {
      // As after a submit: these fields now re-validate while typing, so a fixed error is
      // gone before the next click instead of vanishing on blur and shifting the footer.
      for (const name of fields) form.setValue(name, form.getValues(name), { shouldTouch: true });
      return;
    }
    setReached((current) => Math.max(current, step + 1));
    goTo(step + 1);
  };

  const save = (intent: "draft" | "run") =>
    form.handleSubmit(
      (values) =>
        startSaving(async () => {
          const result = await saveCampaignAction({ id: campaignId, intent, values });
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success(intent === "run" ? "Matching complete. Results are ready." : "Draft saved.");
          router.push(`/campaigns/${result.data.id}/${intent === "run" ? "results" : "criteria"}`);
        }),
      () => toast.error("Some steps still need attention."),
    )();

  const current = WIZARD_STEPS[step];

  return (
    <FormProvider {...form}>
      <WizardStepper current={step} reached={reached} onSelect={goTo} />
      <form onSubmit={(event) => event.preventDefault()} noValidate aria-label={`${current.label} step`}>
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -24 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {current.id === "details" ? <DetailsStep owners={data.owners} threshold={data.threshold} /> : null}
            {current.id === "criteria" ? (
              <CriteriaStep
                fields={data.fields}
                searchBoxes={data.searchBoxes}
                presets={data.presets}
                recruitingCampaigns={data.recruitingCampaigns}
                threshold={data.threshold}
                campaignId={campaignId}
                showErrors={attempted.has(step)}
              />
            ) : null}
            {current.id === "content" ? <ContentStep content={data.content} /> : null}
            {current.id === "review" ? <ReviewStep data={data} onEditStep={goTo} campaignId={campaignId} /> : null}
          </motion.div>
        </AnimatePresence>
        <WizardFooter
          step={step}
          saving={saving}
          cancelHref={campaignId ? `/campaigns/${campaignId}/criteria` : "/campaigns"}
          onBack={() => goTo(step - 1)}
          onNext={next}
          onSaveDraft={() => save("draft")}
          onRun={() => save("run")}
        />
      </form>
    </FormProvider>
  );
}
