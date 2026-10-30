"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            "!rounded-lg !border !border-border !bg-surface !text-ink !shadow-pop !font-sans !text-sm",
          description: "!text-ink-muted",
          success: "[&_[data-icon]]:!text-strong",
          error: "[&_[data-icon]]:!text-danger",
        },
      }}
    />
  );
}
