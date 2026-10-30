"use client";

import { ArrowLeft, ArrowRight, Loader2, Play, Save } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { WIZARD_STEPS } from "./wizard-config";

type WizardFooterProps = {
  step: number;
  saving: boolean;
  cancelHref: string;
  onBack: () => void;
  onNext: () => void;
  onSaveDraft: () => void;
  onRun: () => void;
};

export function WizardFooter({ step, saving, cancelHref, onBack, onNext, onSaveDraft, onRun }: WizardFooterProps) {
  const isLast = step === WIZARD_STEPS.length - 1;
  return (
    <div className="sticky bottom-0 z-20 -mx-4 -mb-5 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background px-4 py-3 sm:-mx-6 sm:-mb-6 sm:px-6 lg:-mx-8 lg:-mb-8 lg:px-8">
      <div className="flex items-center gap-2">
        {step > 0 ? (
          <Button variant="secondary" onClick={onBack} disabled={saving}>
            <ArrowLeft /> Back
          </Button>
        ) : null}
        <Button asChild variant="ghost">
          <Link href={cancelHref}>Cancel</Link>
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <span className="mr-2 text-xs text-ink-muted tabular-nums">
          Step {step + 1} of {WIZARD_STEPS.length}
        </span>
        {isLast ? (
          <>
            <Button variant="secondary" onClick={onSaveDraft} disabled={saving}>
              <Save /> Save draft
            </Button>
            <Button variant="accent" onClick={onRun} disabled={saving}>
              {saving ? <Loader2 className="animate-spin" /> : <Play />} Run matching
            </Button>
          </>
        ) : (
          <Button variant="primary" onClick={onNext}>
            Continue <ArrowRight />
          </Button>
        )}
      </div>
    </div>
  );
}
