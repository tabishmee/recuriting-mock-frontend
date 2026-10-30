import type { Metadata } from "next";
import { ROLE_DESCRIPTIONS, ROLES } from "@/config/constants";
import { Avatar } from "@/components/layout/avatar";
import { InviteUserDialog } from "@/components/settings/invite-user-dialog";
import { ResetPasswordButton } from "@/components/settings/reset-password-button";
import { UserRoleSelect } from "@/components/settings/user-role-select";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getCurrentUser } from "@/lib/auth/current-user";
import { listCredentialStates, type CredentialState } from "@/lib/data/auth";
import { listUsers } from "@/lib/data/settings";
import type { User } from "@/lib/types";
import { keysOf } from "@/lib/utils/enum";
import { formatRelative } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Users & Roles" };

function AccessBadge({ user, credential }: { user: User; credential: CredentialState | undefined }) {
  const [tone, label]: [BadgeTone, string] = !credential
    ? ["neutral", "No password yet"]
    : credential.mustChange
      ? ["possible", "Temporary password"]
      : user.status === "active"
        ? ["strong", "Active"]
        : ["possible", "Invited"];
  return <Badge tone={tone}>{label}</Badge>;
}

export default async function UsersRolesPage() {
  const [users, credentials, me] = await Promise.all([listUsers(), listCredentialStates(), getCurrentUser()]);
  const isAdmin = me.role === "admin";

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <Card className="overflow-hidden">
        <CardHeader>
          <div>
            <CardTitle>Team</CardTitle>
            <CardDescription>
              {users.length} people on the team. Invite someone to create their account and a temporary password.
            </CardDescription>
          </div>
          {isAdmin ? <InviteUserDialog /> : null}
        </CardHeader>
        <Table aria-label="Team members">
          <TableHeader>
            <TableRow>
              <TableHead>Person</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last active</TableHead>
              {isAdmin ? <TableHead className="text-right">Sign-in</TableHead> : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} className="hover:bg-surface-muted">
                <TableCell>
                  <span className="flex items-center gap-3 py-1.5">
                    <Avatar name={user.name} />
                    <span className="min-w-0">
                      <span className="block font-medium text-ink">
                        {user.name}
                        {user.id === me.id ? <span className="ml-1.5 text-xs font-normal text-ink-muted">(you)</span> : null}
                      </span>
                      <span className="block truncate text-xs text-ink-muted">{user.email}</span>
                    </span>
                  </span>
                </TableCell>
                <TableCell>
                  <UserRoleSelect userId={user.id} userName={user.name} role={user.role} />
                </TableCell>
                <TableCell>
                  <AccessBadge user={user} credential={credentials[user.id]} />
                </TableCell>
                <TableCell className="text-ink-muted">{formatRelative(user.lastActiveAt)}</TableCell>
                {isAdmin ? (
                  <TableCell className="text-right">
                    {user.id === me.id ? (
                      <span className="text-xs text-ink-muted">Change it in Account</span>
                    ) : (
                      <ResetPasswordButton userId={user.id} userName={user.name} />
                    )}
                  </TableCell>
                ) : null}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <Card className="p-5">
        <h2 className="text-base font-semibold text-ink">Roles</h2>
        <dl className="mt-3 flex flex-col gap-3">
          {keysOf(ROLES).map((role) => (
            <div key={role}>
              <dt className="text-sm font-medium text-ink">{ROLES[role]}</dt>
              <dd className="text-xs text-ink-muted">{ROLE_DESCRIPTIONS[role]}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
