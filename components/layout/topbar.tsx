import { Suspense } from "react";
import Link from "next/link";
import { Building2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { getCurrentUser } from "@/lib/auth/current-user";
import { UserMenu } from "./user-menu";
import { ProfileSearch } from "./profile-search";

async function CurrentUserMenu() {
  // An unreachable API shouldn't take the whole frame down; the page itself reports it.
  const user = await getCurrentUser({ allowDefaultPassword: true }).catch((error: unknown) => {
    if (error instanceof ApiError) return null;
    throw error;
  });
  if (!user) return <Skeleton className="size-8 rounded-full" />;
  const { name, email, role, avatarColor } = user;
  return <UserMenu user={{ name, email, role, avatarColor }} />;
}

export function Topbar() {
  return (
    <header className="z-30 flex h-16 shrink-0 items-center border-b border-border bg-surface px-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1680px] items-center gap-3 sm:gap-8">
        <Link href="/profiles" className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-accent">
          <span className="grid size-9 place-items-center rounded-lg bg-ink text-sm font-bold text-surface">R</span>
          <span className="hidden leading-tight sm:block">
            <span className="block text-sm font-semibold text-ink">Recruiting</span>
            <span className="block text-[10px] font-medium tracking-[0.12em] text-ink-muted uppercase">Profile directory</span>
          </span>
        </Link>
        <nav aria-label="Workspace" className="hidden shrink-0 md:block">
          <Link href="/profiles" aria-current="page" className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent-soft px-3 text-sm font-semibold text-accent">
            <Building2 aria-hidden className="size-4" />
            Profiles
          </Link>
        </nav>
        <div className="flex min-w-0 flex-1 justify-center">
          <Suspense fallback={<Skeleton className="h-10 w-full max-w-xl rounded-lg" />}>
            <ProfileSearch />
          </Suspense>
        </div>
        <Suspense fallback={<Skeleton className="size-8 rounded-full" />}>
          <CurrentUserMenu />
        </Suspense>
      </div>
    </header>
  );
}
