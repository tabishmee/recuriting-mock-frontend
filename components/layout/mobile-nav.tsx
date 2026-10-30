"use client";

import { Menu, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { overlayClassName } from "@/components/ui/dialog";
import { SidebarContent } from "./sidebar-content";

/** Hamburger button that opens the navigation as a left-hand drawer (below lg). */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open navigation" className="lg:hidden">
          <Menu />
        </Button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={overlayClassName} />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 w-64 outline-none data-[state=closed]:animate-[sheet-out-left_180ms_ease-in] data-[state=open]:animate-[sheet-in-left_240ms_cubic-bezier(0.16,1,0.3,1)]"
        >
          <DialogPrimitive.Title className="sr-only">Navigation</DialogPrimitive.Title>
          <SidebarContent
            collapsed={false}
            onNavigate={() => setOpen(false)}
            footer={
              <DialogPrimitive.Close asChild>
                <button
                  type="button"
                  className="flex h-9 w-full items-center gap-3 rounded-lg px-3 text-sm text-primary-ink-muted transition-colors hover:bg-primary-hover hover:text-primary-foreground focus-visible:outline-primary-foreground"
                >
                  <X aria-hidden className="size-4" /> Close
                </button>
              </DialogPrimitive.Close>
            }
          />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
