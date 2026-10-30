"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { SidebarContent } from "./sidebar-content";
import { useSidebar } from "./sidebar-context";

/** Desktop sidebar (lg and up). Smaller screens use the drawer in the top bar. */
export function AppSidebar() {
  const { collapsed, toggle } = useSidebar();
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <aside
      className={cn(
        "hidden h-full shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:block",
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
            className={cn(
              "flex h-9 w-full items-center gap-3 rounded-lg px-3 text-sm text-primary-ink-muted transition-colors duration-150 hover:bg-primary-hover hover:text-primary-foreground focus-visible:outline-primary-foreground",
              collapsed && "justify-center px-0",
            )}
          >
            <ToggleIcon aria-hidden className="size-4" />
            <span className={cn(collapsed && "sr-only")}>Collapse</span>
          </button>
        }
      />
    </aside>
  );
}
