"use client";

import { Check } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils/cn";
import { WIZARD_STEPS } from "./wizard-config";

type WizardStepperProps = {
  current: number;
  /** Furthest step the user has unlocked by passing validation. */
  reached: number;
  onSelect: (index: number) => void;
};

export function WizardStepper({ current, reached, onSelect }: WizardStepperProps) {
  return (
    <nav aria-label="Campaign steps" className="mb-6">
      <ol className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {WIZARD_STEPS.map((step, index) => {
          const complete = index < current;
          const active = index === current;
          const reachable = index <= reached;
          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!reachable}
                aria-current={active ? "step" : undefined}
                onClick={() => onSelect(index)}
                className={cn(
                  "group relative flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors duration-200",
                  active ? "border-accent bg-accent-soft" : "border-border bg-surface",
                  reachable && !active && "hover:border-border-strong",
                  !reachable && "cursor-not-allowed opacity-60",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors duration-200",
                    complete && "bg-accent text-accent-foreground",
                    active && "bg-primary text-primary-foreground",
                    !complete && !active && "bg-surface-sunken text-ink-muted",
                  )}
                >
                  {complete ? (
                    <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }}>
                      <Check aria-hidden className="size-3.5" strokeWidth={3} />
                    </motion.span>
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-ink">{step.label}</span>
                  <span className="block truncate text-xs text-ink-muted">{step.description}</span>
                </span>
                {complete ? <span className="sr-only">(completed)</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
