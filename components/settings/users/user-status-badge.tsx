import { Badge } from "@/components/ui/badge";
import type { User } from "@/lib/types";
import { realNow } from "@/lib/utils/clock";
import { formatDateTime, formatRelative } from "@/lib/utils/format";

/** True for an invitation nobody can use any more (expired, or none pending). */
export const inviteExpired = (user: Pick<User, "status" | "inviteExpiresAt">) =>
  user.status === "invited" && (!user.inviteExpiresAt || new Date(user.inviteExpiresAt).getTime() <= realNow().getTime());

/** Active, Invited · expires in …, Invite expired, or Revoked. */
export function UserStatusBadge({ user }: { user: Pick<User, "status" | "inviteExpiresAt" | "revokedAt" | "revokedBy"> }) {
  if (user.status === "active") return <Badge tone="strong">Active</Badge>;
  if (user.status === "revoked") {
    return (
      <Badge tone="danger" title={user.revokedAt ? `Removed ${formatDateTime(user.revokedAt)}${user.revokedBy ? ` by ${user.revokedBy}` : ""}` : undefined}>
        Revoked
      </Badge>
    );
  }
  if (inviteExpired(user)) return <Badge tone="neutral">Invite expired</Badge>;
  return (
    <Badge tone="possible" title={`Link valid until ${formatDateTime(user.inviteExpiresAt)}`}>
      Invited · expires {formatRelative(user.inviteExpiresAt)}
    </Badge>
  );
}
