import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NoAccess } from "@/components/feedback/no-access";
import { InviteLinksProvider } from "@/components/settings/users/invite-links";
import { InviteUserDialog } from "@/components/settings/users/invite-user-dialog";
import { RoleCards } from "@/components/settings/users/role-cards";
import { UsersTable } from "@/components/settings/users/users-table";
import { getCurrentUser } from "@/lib/auth/current-user";
import { can } from "@/lib/auth/permissions";
import { countTeamByRole, listTeam, listUserOptions } from "@/lib/data/users";
import { parseUserQuery } from "@/lib/schemas/queries";
import type { Role } from "@/lib/types";
import { formatNumber } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Users & Roles" };

const PAGE_SIZE = 25;

export default async function UsersRolesPage({ searchParams }: PageProps<"/settings/users-roles">) {
  const [params, me] = await Promise.all([searchParams, getCurrentUser()]);
  if (!can(me.role, "users.manage")) return <NoAccess message="Only admins can invite people, change roles or remove access." />;

  const query = parseUserQuery(params);
  const filters = { search: query.q, status: query.status };
  const [page, roleCounts, admins, active] = await Promise.all([
    listTeam({ ...filters, role: query.role, page: query.page, pageSize: PAGE_SIZE }),
    countTeamByRole(filters),
    // The last active admin can't be demoted or revoked; one row is enough to know who that is.
    listTeam({ role: "admin", status: "active", page: 1, pageSize: 1 }),
    // Active people with their roles (already fetched for owner pickers); enough to count each role.
    listUserOptions(),
  ]);
  const activeCounts: Record<Role, number> = { admin: 0, recruiter: 0, viewer: 0 };
  for (const person of active) activeCounts[person.role] += 1;
  // A page past the end (its last person was just removed) falls back to the last page that has rows.
  if (!page.rows.length && page.total && query.page > 1) {
    const last = new URLSearchParams(Object.entries(params).flatMap(([key, value]) => (typeof value === "string" ? [[key, value]] : [])));
    last.set("page", String(Math.ceil(page.total / page.pageSize)));
    redirect(`/settings/users-roles?${last}`);
  }

  return (
    <InviteLinksProvider>
      <div className="flex flex-col gap-8">
        <RoleCards activeCounts={activeCounts} />
        <section aria-labelledby="team-heading" className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="team-heading" className="text-base font-semibold text-ink">
                Team
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                {formatNumber(page.counts.active)} active · {formatNumber(page.counts.invited)} invited. Invite people by email; they choose their own
                password.
              </p>
            </div>
            <InviteUserDialog />
          </div>
          <UsersTable
            page={page}
            counts={page.counts}
            roleCounts={roleCounts}
            meId={me.id}
            lastAdminId={admins.total === 1 ? (admins.rows[0]?.id ?? null) : null}
          />
        </section>
      </div>
    </InviteLinksProvider>
  );
}
