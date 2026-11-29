"use client";

import { Ban, History, Link2, MailPlus, MoreHorizontal, RotateCcw, UserX } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { ROLES } from "@/config/constants";
import { DataTable } from "@/components/data-table/data-table";
import { columnHelper } from "@/components/data-table/features";
import { SearchFilter } from "@/components/data-table/search-filter";
import { useSharedUrlState } from "@/components/data-table/url-state-context";
import { Avatar } from "@/components/layout/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select } from "@/components/ui/select";
import { cancelInviteAction, resendInviteAction, restoreUserAction, revokeUserAction } from "@/lib/actions/users";
import type { UserCounts } from "@/lib/data/users";
import type { Page, Role, User, UserStatus } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { formatDateTime, formatNumber, formatRelative } from "@/lib/utils/format";
import { copyText, useInviteLinks } from "./invite-links";
import { UserActivitySheet } from "./user-activity-sheet";
import { UserRoleSelect } from "./user-role-select";
import { UserStatusBadge } from "./user-status-badge";

const STATUS_TABS: { id: "all" | UserStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "invited", label: "Invited" },
  { id: "revoked", label: "Revoked" },
];

/** Status filter with live counts, stored in the URL as `?status=`. */
function StatusTabs({ counts }: { counts: UserCounts }) {
  const { searchParams, setParams } = useSharedUrlState();
  const active = searchParams.get("status") ?? "all";
  return (
    <div role="tablist" aria-label="Filter by status" className="scrollbar-none flex max-w-full overflow-x-auto rounded-lg border border-border bg-surface-sunken p-0.5">
      {STATUS_TABS.map((tab) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => setParams({ status: tab.id === "all" ? null : tab.id })}
            className={cn(
              "relative flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150",
              selected ? "text-ink" : "text-ink-muted hover:text-ink",
            )}
          >
            {selected ? (
              <motion.span layoutId="user-status-tab" transition={{ type: "spring", bounce: 0.15, duration: 0.35 }} className="absolute inset-0 rounded-md bg-surface shadow-card" />
            ) : null}
            <span className="relative">{tab.label}</span>
            <span className="relative text-ink-muted tabular-nums">{formatNumber(counts[tab.id])}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Role filter; each option shows how many people (with the current search and status) hold it. */
function RoleFilter({ counts }: { counts: Record<Role, number> }) {
  const { searchParams, setParams } = useSharedUrlState();
  const total = counts.admin + counts.recruiter + counts.viewer;
  const options = [
    { value: "all", label: "All roles", count: total },
    ...(Object.keys(ROLES) as Role[]).map((role) => ({ value: role, label: `${ROLES[role]}s`, count: counts[role] })),
  ];
  return (
    <Select
      aria-label="Filter by role"
      className="h-8 w-40 text-xs"
      value={searchParams.get("role") ?? "all"}
      onValueChange={(value) => setParams({ role: value === "all" ? null : value })}
      options={options}
    />
  );
}

type Confirm = { kind: "revoke" | "cancel"; user: User };

const column = columnHelper<User>();

type ColumnContext = {
  meId: string;
  lastAdminId: string | null;
  linkFor: (userId: string) => string | null;
  onResend: (user: User) => void;
  onCopy: (user: User) => void;
  onRestore: (user: User) => void;
  onConfirm: (confirm: Confirm) => void;
  onActivity: (user: User) => void;
};

function roleLock(user: User, { meId, lastAdminId }: ColumnContext): string | undefined {
  if (user.id === meId) return "You can't change your own role";
  if (user.id === lastAdminId) return "The team needs at least one active admin";
  if (user.status === "revoked") return "Restore access to change the role";
  return undefined;
}

function createUserColumns(context: ColumnContext) {
  return column.columns([
    column.accessor("name", {
      header: "Person",
      enableHiding: false,
      meta: { label: "Person", cellClassName: "sm:min-w-56 max-w-80" },
      cell: ({ row: { original: user } }) => (
        <span className={cn("flex items-center gap-3 py-1.5", user.status === "revoked" && "opacity-60")}>
          <Avatar name={user.name} color={user.avatarColor} />
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 font-medium text-ink">
              <span className="truncate">{user.name}</span>
              {user.id === context.meId ? <span className="shrink-0 text-xs font-normal text-ink-muted">(you)</span> : null}
            </span>
            <span className="block truncate text-xs text-ink-muted">{user.email}</span>
            {/* Phones: status and role sit under the name instead of in their own columns. */}
            <span className="mt-1.5 flex flex-wrap items-center gap-2 sm:hidden">
              <UserRoleSelect userId={user.id} userName={user.name} role={user.role} disabledReason={roleLock(user, context)} />
              <UserStatusBadge user={user} />
            </span>
          </span>
        </span>
      ),
    }),
    column.accessor("role", {
      header: "Role",
      enableHiding: false,
      meta: { label: "Role", headClassName: "hidden sm:table-cell", cellClassName: "hidden sm:table-cell" },
      cell: ({ row: { original: user } }) => (
        <UserRoleSelect userId={user.id} userName={user.name} role={user.role} disabledReason={roleLock(user, context)} />
      ),
    }),
    column.accessor("status", {
      header: "Status",
      meta: { label: "Status", headClassName: "hidden sm:table-cell", cellClassName: "hidden sm:table-cell" },
      cell: ({ row: { original: user } }) => <UserStatusBadge user={user} />,
    }),
    column.accessor("lastActiveAt", {
      header: "Last active",
      meta: { label: "Last active", headClassName: "hidden md:table-cell", cellClassName: "hidden md:table-cell text-ink-muted" },
      cell: ({ getValue }) => {
        const value = getValue();
        return value ? <time dateTime={value} title={formatDateTime(value)} suppressHydrationWarning>{formatRelative(value)}</time> : "Never";
      },
    }),
    column.display({
      id: "actions",
      enableHiding: false,
      meta: { headClassName: "w-10", cellClassName: "w-10" },
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row: { original: user } }) => {
        const self = user.id === context.meId;
        const link = user.status === "invited" ? context.linkFor(user.id) : null;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${user.name}`}>
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {user.status === "invited" ? (
                <>
                  <DropdownMenuItem onSelect={() => context.onResend(user)}>
                    <MailPlus /> Resend invitation
                  </DropdownMenuItem>
                  {link ? (
                    <DropdownMenuItem onSelect={() => context.onCopy(user)}>
                      <Link2 /> Copy invite link
                    </DropdownMenuItem>
                  ) : null}
                </>
              ) : null}
              {user.status === "revoked" ? (
                <DropdownMenuItem onSelect={() => context.onRestore(user)}>
                  <RotateCcw /> Restore access
                </DropdownMenuItem>
              ) : null}
              <DropdownMenuItem onSelect={() => context.onActivity(user)}>
                <History /> View activity
              </DropdownMenuItem>
              {user.status === "invited" ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem tone="danger" onSelect={() => context.onConfirm({ kind: "cancel", user })}>
                    <Ban /> Cancel invitation
                  </DropdownMenuItem>
                </>
              ) : null}
              {user.status === "active" && !self ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem tone="danger" disabled={user.id === context.lastAdminId} onSelect={() => context.onConfirm({ kind: "revoke", user })}>
                    <UserX /> Revoke access
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    }),
  ]);
}

const CONFIRM_COPY = {
  revoke: {
    title: (name: string) => `Revoke access for ${name}?`,
    body: "They're signed out everywhere right away and can't sign in or reset their password. Their campaigns and history stay. You can restore access later.",
    action: "Revoke access",
  },
  cancel: {
    title: (name: string) => `Cancel the invitation for ${name}?`,
    body: "The invitation link stops working and they're removed from the team list. You can invite them again any time.",
    action: "Cancel invitation",
  },
} as const;

type UsersTableProps = {
  page: Page<User>;
  counts: UserCounts;
  roleCounts: Record<Role, number>;
  meId: string;
  /** The only active admin, when there is exactly one. */
  lastAdminId: string | null;
};

/** The team: search, role and status filters, inline role changes and per-person actions. */
export function UsersTable({ page, counts, roleCounts, meId, lastAdminId }: UsersTableProps) {
  const { linkFor, remember } = useInviteLinks();
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [shownConfirm, setShownConfirm] = useState<Confirm | null>(null);
  if (confirm && confirm !== shownConfirm) setShownConfirm(confirm);
  const [activityFor, setActivityFor] = useState<User | null>(null);
  const [busy, startTransition] = useTransition();

  const columns = useMemo(() => {
    const onCopy = async (user: User) => {
      const link = linkFor(user.id);
      if (!link) return;
      if (await copyText(link)) toast.success("Invite link copied", { description: `Share it only with ${user.name}.` });
      else toast.error("Couldn't copy the link.");
    };
    const onResend = (user: User) =>
      startTransition(async () => {
        const result = await resendInviteAction(user.id);
        if (!result.ok) return void toast.error(result.error);
        remember(user.id, result.data.inviteUrl);
        if (result.data.delivery === "sent") toast.success(`Invitation resent to ${user.email}`);
        else if (result.data.delivery === "logged") toast.info("Email not sent in this environment", { description: "Use Copy invite link in the row menu instead." });
        else toast.error("The invitation email didn't go out", { description: result.data.error ?? "Try again in a moment." });
      });
    const onRestore = (user: User) =>
      startTransition(async () => {
        const result = await restoreUserAction(user.id);
        if (!result.ok) return void toast.error(result.error);
        if (result.data === "active") toast.success(`${user.name} can sign in again`);
        else toast.success(`Access restored for ${user.name}`, { description: "They never set a password, so resend the invitation." });
      });
    return createUserColumns({ meId, lastAdminId, linkFor, onCopy, onResend, onRestore, onConfirm: setConfirm, onActivity: setActivityFor });
  }, [meId, lastAdminId, linkFor, remember]);

  const runConfirmed = () =>
    startTransition(async () => {
      if (!confirm) return;
      const { kind, user } = confirm;
      const result = kind === "revoke" ? await revokeUserAction(user.id) : await cancelInviteAction(user.id);
      if (!result.ok) return void toast.error(result.error);
      setConfirm(null);
      toast.success(kind === "revoke" ? `${user.name} can no longer sign in` : `Invitation for ${user.name} cancelled`);
    });

  const copy = shownConfirm ? CONFIRM_COPY[shownConfirm.kind] : null;

  return (
    <>
      <DataTable
        label="Team members"
        columns={columns}
        data={page.rows}
        total={page.total}
        page={page.page}
        pageSize={page.pageSize}
        sort={null}
        getRowId={(user) => user.id}
        emptyMessage="Nobody matches this search."
        showColumnToggle={false}
        wrapToolbar
        toolbar={
          <>
            <SearchFilter param="q" placeholder="Search name or email" />
            <RoleFilter counts={roleCounts} />
          </>
        }
        toolbarEnd={<StatusTabs counts={counts} />}
      />
      <Dialog open={confirm !== null} onOpenChange={(open) => (open || busy ? null : setConfirm(null))}>
        <DialogContent
          title={shownConfirm && copy ? copy.title(shownConfirm.user.name) : ""}
          description={shownConfirm?.user.email}
          footer={
            <>
              <Button variant="secondary" onClick={() => setConfirm(null)} disabled={busy}>
                Keep
              </Button>
              <Button variant="danger" onClick={runConfirmed} loading={busy}>
                {copy?.action}
              </Button>
            </>
          }
        >
          <p className="text-sm text-ink-muted">{copy?.body}</p>
        </DialogContent>
      </Dialog>
      <UserActivitySheet user={activityFor} onClose={() => setActivityFor(null)} />
    </>
  );
}
