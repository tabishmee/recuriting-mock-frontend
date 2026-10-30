"use client";

import { motion } from "motion/react";
import { ToggleGroup } from "radix-ui";
import { useId } from "react";
import { cn } from "@/lib/utils/cn";

export type SegmentOption<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  value: T;
  options: readonly SegmentOption<T>[];
  onValueChange: (value: T) => void;
  "aria-label": string;
  size?: "sm" | "md";
  className?: string;
};

/** Pill-style single choice toggle with a sliding indicator. */
export function SegmentedControl<T extends string>({
  value,
  options,
  onValueChange,
  size = "md",
  className,
  "aria-label": ariaLabel,
}: SegmentedControlProps<T>) {
  const indicatorId = useId();
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      aria-label={ariaLabel}
      onValueChange={(next) => {
        const option = options.find((candidate) => candidate.value === next);
        if (option) onValueChange(option.value);
      }}
      className={cn(
        "inline-flex items-center rounded-lg border border-border bg-surface-sunken p-0.5",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <ToggleGroup.Item
            key={option.value}
            value={option.value}
            className={cn(
              "relative rounded-md font-medium transition-colors duration-150",
              size === "sm" ? "h-6 px-2 text-xs" : "h-7 px-3 text-xs",
              active ? "text-ink" : "text-ink-muted hover:text-ink",
            )}
          >
            {active ? (
              <motion.span
                layoutId={indicatorId}
                transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
                className="absolute inset-0 rounded-md bg-surface shadow-card"
              />
            ) : null}
            <span className="relative">{option.label}</span>
          </ToggleGroup.Item>
        );
      })}
    </ToggleGroup.Root>
  );
}
