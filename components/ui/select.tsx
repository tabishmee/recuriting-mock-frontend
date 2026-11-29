"use client";

import { Check, ChevronDown } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { controlClassName } from "./input";

export type SelectOption = { value: string; label: string; description?: string; count?: number };
export type SelectOptionGroup = { label: string; options: SelectOption[] };

type SelectProps = Omit<ComponentProps<typeof SelectPrimitive.Root>, "children"> & {
  id?: string;
  placeholder?: string;
  options?: SelectOption[];
  groups?: SelectOptionGroup[];
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

/** Custom single-select dropdown built on Radix Select. */
export function Select({
  id,
  placeholder = "Select…",
  options,
  groups,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...rootProps
}: SelectProps) {
  return (
    <SelectPrimitive.Root {...rootProps}>
      <SelectPrimitive.Trigger
        id={id}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        className={cn(
          controlClassName,
          "group flex h-9 items-center justify-between gap-2 text-left data-[placeholder]:text-ink-subtle [&>span]:truncate",
          className,
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon>
          <ChevronDown className="size-4 text-ink-muted transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-[min(var(--radix-select-content-available-height),22rem)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-border bg-surface shadow-pop origin-(--radix-select-content-transform-origin) data-[state=closed]:animate-floating-out data-[state=open]:animate-floating-in"
        >
          <SelectPrimitive.Viewport className="p-1">
            {options?.map((option) => <SelectItem key={option.value} option={option} />)}
            {groups?.map((group) => (
              <SelectPrimitive.Group key={group.label}>
                <SelectPrimitive.Label className="px-2 pt-2 pb-1 text-xs font-semibold text-ink-subtle uppercase">
                  {group.label}
                </SelectPrimitive.Label>
                {group.options.map((option) => (
                  <SelectItem key={option.value} option={option} />
                ))}
              </SelectPrimitive.Group>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

function SelectItem({ option }: { option: SelectOption }) {
  return (
    <SelectPrimitive.Item
      value={option.value}
      className="relative flex cursor-default items-start gap-2 rounded-md py-1.5 pr-8 pl-2 text-sm text-ink outline-none select-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent-soft data-[highlighted]:text-ink"
    >
      <div className="min-w-0">
        <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
        {option.description ? (
          <p className="text-xs text-ink-muted">{option.description}</p>
        ) : null}
      </div>
      {option.count !== undefined ? <span className="ml-auto pl-2 text-xs text-ink-muted tabular-nums">{option.count.toLocaleString("en-US")}</span> : null}
      <SelectPrimitive.ItemIndicator className="absolute top-2 right-2 text-accent">
        <Check className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}
