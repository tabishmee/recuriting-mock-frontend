"use client";

import { ArrowRight, Check, Eye, Minus, ShieldCheck, UserCog, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ROLE_DESCRIPTIONS, ROLES } from "@/config/constants";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { can, type Permission } from "@/lib/auth/permissions";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";

const ROLE_STYLE: Record<Role, { icon: LucideIcon; tile: string }> = {
  admin: { icon: ShieldCheck, tile: "bg-accent-soft text-accent" },
  recruiter: { icon: UserCog, tile: "bg-info-soft text-info" },
  viewer: { icon: Eye, tile: "bg-surface-sunken text-ink-muted" },
};

/** What each permission means in plain words, grouped the way people think about the product. */
const ACCESS: { area: string; items: { label: string; permission: Permission | null }[] }[] = [
  {
    area: "Everyone",
    items: [
      { label: "View profiles, campaigns, results and logs", permission: null },
      { label: "View email templates, sequences and question sets", permission: null },
      { label: "Manage their own account and password", permission: null },
    ],
  },
  {
    area: "Campaigns",
    items: [
      { label: "Create, edit and delete campaigns, run matching", permission: "campaigns.manage" },
      { label: "Send campaign email, pause or cancel sends", permission: "email.send" },
      { label: "Export results", permission: "results.export" },
    ],
  },
  {
    area: "Library",
    items: [
      { label: "Filter presets", permission: "presets.manage" },
      { label: "Search boxes", permission: "searchBoxes.manage" },
      { label: "Create and edit email templates, sequences and question sets", permission: "content.manage" },
    ],
  },
  {
    area: "Data sync",
    items: [
      { label: "Start a Zoho sync", permission: "sync.run" },
      { label: "Change the sync schedule", permission: "sync.schedule" },
    ],
  },
  {
    area: "Administration",
    items: [
      { label: "General settings and the field library", permission: "settings.manage" },
      { label: "Invite people, change roles, remove access", permission: "users.manage" },
    ],
  },
];

const ROLE_ORDER: Role[] = ["admin", "recruiter", "viewer"];
const allowedCount = (role: Role) => ACCESS.flatMap((group) => group.items).filter((item) => !item.permission || can(role, item.permission)).length;
const TOTAL = ACCESS.flatMap((group) => group.items).length;

/** One card per role with how many active people hold it; a card opens the full access list. */
export function RoleCards({ activeCounts }: { activeCounts: Record<Role, number> }) {
  const [open, setOpen] = useState<Role | null>(null);
  // Keep the last role on screen while the dialog animates closed.
  const [shown, setShown] = useState<Role>("admin");
  if (open && open !== shown) setShown(open);

  return (
    <section aria-labelledby="roles-heading" className="flex flex-col gap-3">
      <div>
        <h2 id="roles-heading" className="text-base font-semibold text-ink">
          Roles
        </h2>
        <p className="mt-0.5 text-xs text-ink-muted">What each role can do. Open a role to see its full access.</p>
      </div>
      {/* Phones swipe through the cards sideways so the team list stays close; wider screens show all three. */}
      <div className="scrollbar-none -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
        {ROLE_ORDER.map((role) => {
          const { icon: Icon, tile } = ROLE_STYLE[role];
          return (
            <button
              key={role}
              type="button"
              onClick={() => setOpen(role)}
              aria-haspopup="dialog"
              className="group flex w-[17.5rem] shrink-0 snap-start flex-col gap-3 rounded-lg border md:w-auto border-border bg-surface p-4 text-left shadow-card transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-px hover:border-border-strong hover:shadow-pop focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="flex items-start justify-between gap-3">
                <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-lg", tile)}>
                  <Icon className="size-5" />
                </span>
                <span className="text-right">
                  <span className="block text-lg leading-6 font-semibold text-ink tabular-nums">{formatNumber(activeCounts[role])}</span>
                  <span className="block text-xs text-ink-muted">active</span>
                </span>
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink">{ROLES[role]}</span>
                <span className="mt-0.5 line-clamp-2 block text-xs text-ink-muted">{ROLE_DESCRIPTIONS[role]}</span>
              </span>
              <span className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                <span className="text-ink-muted tabular-nums">
                  {allowedCount(role)} of {TOTAL} abilities
                </span>
                <span className="flex items-center gap-1 font-medium text-accent">
                  View access <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <RoleDialog role={shown} open={open !== null} onClose={() => setOpen(null)} activeCount={activeCounts[shown]} />
    </section>
  );
}

function RoleDialog({ role, open, onClose, activeCount }: { role: Role; open: boolean; onClose: () => void; activeCount: number }) {
  const { icon: Icon, tile } = ROLE_STYLE[role];
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? null : onClose())}>
      <DialogContent
        className="max-w-xl"
        title={`${ROLES[role]} role`}
        description={ROLE_DESCRIPTIONS[role]}
        footer={
          <>
            <Button variant="secondary" asChild>
              <Link href={`/settings/users-roles?role=${role}`} scroll={false} onClick={onClose}>
                Show {ROLES[role].toLowerCase()}s in the table
              </Link>
            </Button>
            <Button variant="primary" onClick={onClose}>
              Done
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3 rounded-lg bg-surface-muted px-3 py-2.5">
            <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-lg", tile)}>
              <Icon className="size-4" />
            </span>
            <p className="text-sm text-ink">
              <span className="font-semibold tabular-nums">{formatNumber(activeCount)}</span> active {activeCount === 1 ? "person has" : "people have"} this
              role · <span className="tabular-nums">{allowedCount(role)}</span> of {TOTAL} abilities
            </p>
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            {ACCESS.map((group) => (
              <section key={group.area} className="min-w-0">
                <h3 className="mb-1.5 text-[11px] font-semibold tracking-wider text-ink-subtle uppercase">{group.area}</h3>
                <ul className="flex flex-col gap-1.5">
                  {group.items.map((item) => {
                    const allowed = !item.permission || can(role, item.permission);
                    const Mark = allowed ? Check : Minus;
                    return (
                      <li key={item.label} className={cn("flex items-start gap-2 text-sm", allowed ? "text-ink" : "text-ink-subtle")}>
                        <span
                          aria-hidden
                          className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full", allowed ? "bg-strong-soft text-strong" : "bg-surface-sunken")}
                        >
                          <Mark className="size-3" />
                        </span>
                        <span>
                          {item.label}
                          <span className="sr-only">{allowed ? " (allowed)" : " (not allowed)"}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
          <p className="text-xs text-ink-muted">Every action is checked on the server too, so hiding a button is never the only protection.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
