"use client";

import { ChevronDown, LogOut, Settings, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { ACCOUNT_PATH } from "@/config/auth";
import { ROLES } from "@/config/constants";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logoutAction } from "@/lib/actions/auth";
import { can } from "@/lib/auth/permissions";
import type { User } from "@/lib/types";
import { Avatar } from "./avatar";

export function UserMenu({ user }: { user: Pick<User, "name" | "email" | "role" | "avatarColor"> }) {
  const [signingOut, startSignOut] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account menu for ${user.name}`}
        className="group flex items-center gap-2 rounded-lg py-1 pr-2 pl-1 transition-colors hover:bg-surface-sunken"
      >
        <Avatar name={user.name} color={user.avatarColor} />
        <span className="hidden text-left leading-tight md:block">
          <span className="block text-sm font-medium text-ink">{user.name}</span>
          <span className="block text-xs text-ink-muted">{ROLES[user.role]}</span>
        </span>
        <ChevronDown
          aria-hidden
          className="size-4 text-ink-muted transition-transform duration-200 group-data-[state=open]:rotate-180"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60">
        <DropdownMenuLabel className="flex items-center gap-2.5 font-normal">
          <Avatar name={user.name} color={user.avatarColor} className="size-9" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-ink">{user.name}</span>
            <span className="block truncate text-xs text-ink-muted">{user.email}</span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={ACCOUNT_PATH}>
            <UserRound /> Your account
          </Link>
        </DropdownMenuItem>
        {can(user.role, "users.manage") ? (
          <DropdownMenuItem asChild>
            <Link href="/settings/users-roles">
              <UsersRound /> Users &amp; roles
            </Link>
          </DropdownMenuItem>
        ) : null}
        {can(user.role, "settings.manage") ? (
          <DropdownMenuItem asChild>
            <Link href="/settings/general">
              <Settings /> Settings
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={signingOut}
          onSelect={(event) => {
            event.preventDefault();
            startSignOut(() => logoutAction());
          }}
        >
          <LogOut /> {signingOut ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
