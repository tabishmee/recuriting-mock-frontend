import type { Metadata } from "next";
import { ROLE_DESCRIPTIONS, ROLES } from "@/config/constants";
import { Avatar } from "@/components/layout/avatar";
import { InviteUserDialog } from "@/components/settings/invite-user-dialog";
import { UserRoleSelect } from "@/components/settings/user-role-select";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listUsers } from "@/lib/data/settings";
import { keysOf } from "@/lib/utils/enum";
import { formatRelative } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Users & Roles" };

export default async function UsersRolesPage() {
  const users = await listUsers();

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <Card className="overflow-hidden">
        <CardHeader>
          <div>
            <CardTitle>Team</CardTitle>
            <CardDescription>{users.length} people can access the campaign platform.</CardDescription>
          </div>
          <InviteUserDialog />
        </CardHeader>
        <Table aria-label="Team members">
          <TableHeader>
            <TableRow>
              <TableHead>Person</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last active</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} className="hover:bg-surface-muted">
                <TableCell>
                  <span className="flex items-center gap-3 py-1.5">
                    <Avatar name={user.name} />
                    <span className="min-w-0">
                      <span className="block font-medium text-ink">{user.name}</span>
                      <span className="block truncate text-xs text-ink-muted">{user.email}</span>
                    </span>
                  </span>
                </TableCell>
                <TableCell>
                  <UserRoleSelect userId={user.id} userName={user.name} role={user.role} />
                </TableCell>
                <TableCell>
                  <Badge tone={user.status === "active" ? "strong" : "possible"}>
                    {user.status === "active" ? "Active" : "Invited"}
                  </Badge>
                </TableCell>
                <TableCell className="text-ink-muted">{formatRelative(user.lastActiveAt)}</TableCell>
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
