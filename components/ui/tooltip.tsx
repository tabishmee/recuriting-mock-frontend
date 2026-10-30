"use client";

import { Tooltip as TooltipPrimitive } from "radix-ui";
import { useState, type ReactNode } from "react";

export const TooltipProvider = TooltipPrimitive.Provider;

type TooltipProps = {
  content: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  /** Suppresses the tooltip, e.g. when the label is already visible. The trigger stays mounted. */
  disabled?: boolean;
  children: ReactNode;
};

export function Tooltip({ content, side = "top", disabled = false, children }: TooltipProps) {
  const [open, setOpen] = useState(false);
  return (
    <TooltipPrimitive.Root open={open && !disabled} onOpenChange={setOpen}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={6}
          className="z-50 max-w-xs rounded-md bg-ink px-2 py-1 text-xs text-surface shadow-pop origin-(--radix-tooltip-content-transform-origin) data-[state=closed]:animate-floating-out data-[state=delayed-open]:animate-floating-in data-[state=instant-open]:animate-floating-in"
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
