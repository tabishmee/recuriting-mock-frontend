import type { ReactNode } from "react";
import { PermissionsProvider } from "@/components/auth/permissions-provider";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarProvider } from "@/components/layout/sidebar-context";
import { Topbar } from "@/components/layout/topbar";
import { getViewer } from "@/lib/auth/current-user";

/**
 * Fixed app frame. Being position: fixed keeps the document itself from ever
 * scrolling, so there is one scrollbar (on <main>) and the sidebar and top bar
 * never move. Vertical padding lives on the inner wrapper, not on <main>, so
 * sticky footers sit flush with the bottom edge.
 *
 * Page entrances are a CSS fade in template.tsx. It never delays new content,
 * unlike a view transition, which holds updates until its animation ends.
 *
 * The viewer (id + role) starts loading here but isn't awaited, so the shell stays static;
 * controls that depend on the role read it with useCan inside their Suspense boundaries.
 */
export default function PlatformLayout({ children }: { children: ReactNode }) {
  return (
    <PermissionsProvider viewer={getViewer()}>
      <SidebarProvider>
        <a
          href="#main-content"
          className="sr-only z-50 rounded-md bg-surface px-3 py-2 text-sm font-medium text-ink shadow-pop focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <div className="fixed inset-0 flex">
          <AppSidebar />
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <Topbar />
            <main id="main-content" tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto px-4 outline-none sm:px-6 lg:px-8">
              <div className="mx-auto w-full max-w-[1440px] py-5 sm:py-6 lg:py-8">
                {children}
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </PermissionsProvider>
  );
}
