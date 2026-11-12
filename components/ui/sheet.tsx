"use client";

import { X } from "lucide-react";
import { Dialog as SheetPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Button } from "./button";
import { overlayClassName } from "./dialog";

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;

type SheetContentProps = ComponentProps<typeof SheetPrimitive.Content> & {
  title: string;
  description?: string;
  headerMeta?: ReactNode;
  /** Shown left of the title. */
  icon?: ReactNode;
  /** Pinned below the scrolling body, e.g. Apply / Cancel. */
  footer?: ReactNode;
};

/** Right-hand drawer for record details. */
export function SheetContent({
  className,
  title,
  description,
  headerMeta,
  icon,
  footer,
  children,
  ...props
}: SheetContentProps) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className={overlayClassName} />
      <SheetPrimitive.Content
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-border bg-surface shadow-pop outline-none will-change-transform data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in",
          className,
        )}
        {...props}
      >
        <header className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          {icon}
          <div className="min-w-0 flex-1">
            <SheetPrimitive.Title className="text-base font-semibold text-ink">
              {title}
            </SheetPrimitive.Title>
            <SheetPrimitive.Description
              className={cn("mt-0.5 text-xs text-ink-muted", !description && "sr-only")}
            >
              {description ?? title}
            </SheetPrimitive.Description>
            {headerMeta ? <div className="mt-3">{headerMeta}</div> : null}
          </div>
          <SheetPrimitive.Close asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Close panel">
              <X />
            </Button>
          </SheetPrimitive.Close>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer ? <footer className="flex items-center justify-end gap-2 border-t border-border px-6 py-3">{footer}</footer> : null}
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}
