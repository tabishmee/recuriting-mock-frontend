import { Suspense } from "react";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth/current-user";
import { Breadcrumbs } from "./breadcrumbs";
import { LastSyncIndicator } from "./last-sync-indicator";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";

async function CurrentUserMenu() {
  const user = await getCurrentUser();
  return <UserMenu user={user} />;
}

export function Topbar() {
  return (
    <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-3 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <MobileNav />
        <Suspense fallback={<Skeleton className="h-4 w-40" />}>
          <Breadcrumbs />
        </Suspense>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <div className="hidden md:block">
          <Suspense fallback={<Skeleton className="h-4 w-36" />}>
            <LastSyncIndicator />
          </Suspense>
        </div>
        <Separator orientation="vertical" className="hidden h-6 md:block" />
        <Suspense fallback={<Skeleton className="size-8 rounded-full" />}>
          <CurrentUserMenu />
        </Suspense>
      </div>
    </header>
  );
}
