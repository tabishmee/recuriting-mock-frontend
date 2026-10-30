import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** Shared look for every text-like control (inputs, textareas, select triggers). */
export const controlClassName =
  "w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink shadow-card transition-[border-color,box-shadow] duration-150 placeholder:text-ink-subtle hover:border-border-strong focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/15 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger aria-invalid:ring-danger/15 data-[invalid=true]:border-danger";

export function Input({ className, type = "text", ...props }: ComponentProps<"input">) {
  return (
    <input type={type} className={cn(controlClassName, "h-9 tabular-nums", className)} {...props} />
  );
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(controlClassName, "min-h-20 resize-y py-2 leading-relaxed", className)}
      {...props}
    />
  );
}
