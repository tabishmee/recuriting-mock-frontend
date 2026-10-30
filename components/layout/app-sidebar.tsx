"use client";

import { PanelLeftClose } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { SidebarContent } from "./sidebar-content";
import { useSidebar } from "./sidebar-context";
import { sidebarLabelClass } from "./sidebar-nav";

/** Desktop sidebar (lg and up). Smaller screens use the drawer in the top bar. */
export function AppSidebar() {
  const { collapsed, toggle, animate } = useSidebar();

  return (
    <aside
      className={cn(
        "hidden h-full shrink-0 overflow-hidden lg:block",
        // No transition on the first paint, so a remembered collapsed state doesn't animate in.
        animate && "transition-[width] duration-300 ease-(--ease-emphasized)",
        collapsed ? "w-16" : "w-60",
      )}
    >
      <SidebarContent
        collapsed={collapsed}
        footer={
          <button
            type="button"
            onClick={toggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className="flex h-9 w-full items-center gap-3 overflow-hidden rounded-lg px-3 text-sm text-primary-ink-muted transition-colors duration-150 hover:bg-primary-hover hover:text-primary-foreground focus-visible:outline-primary-foreground"
          >
            {/* One icon that turns around, instead of swapping icons mid-animation. */}
            <PanelLeftClose
              aria-hidden
              className={cn("size-4 shrink-0 transition-transform duration-300 ease-(--ease-emphasized)", collapsed && "rotate-180")}
            />
            <span className={sidebarLabelClass(collapsed)}>Collapse</span>
          </button>
        }
      />
    </aside>
  );
}
