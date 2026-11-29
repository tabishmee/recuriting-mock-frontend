import { ROLES } from "@/config/constants";
import type { Role, UserEvent } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { formatDateTime, formatRelative } from "@/lib/utils/format";

type Tone = "neutral" | "good" | "warn" | "bad";

const ACTIONS: Record<string, { label: string; tone: Tone }> = {
  invited: { label: "Invited to the team", tone: "neutral" },
  invite_resent: { label: "Invitation resent", tone: "neutral" },
  invite_cancelled: { label: "Invitation cancelled", tone: "warn" },
  invite_accepted: { label: "Accepted the invitation", tone: "good" },
  signed_in: { label: "Signed in", tone: "good" },
  sign_in_failed: { label: "Failed sign-in attempt", tone: "warn" },
  locked: { label: "Locked after too many failed attempts", tone: "bad" },
  password_changed: { label: "Changed the password", tone: "neutral" },
  password_change_failed: { label: "Wrong current password when changing it", tone: "warn" },
  password_reset_requested: { label: "Asked for a password reset link", tone: "neutral" },
  password_reset: { label: "Reset the password", tone: "neutral" },
  role_changed: { label: "Role changed", tone: "neutral" },
  name_changed: { label: "Name changed", tone: "neutral" },
  revoked: { label: "Access removed", tone: "bad" },
  restored: { label: "Access restored", tone: "good" },
  profile_updated: { label: "Profile updated", tone: "neutral" },
  signed_out_everywhere: { label: "Signed out of other devices", tone: "neutral" },
};

const DOT: Record<Tone, string> = { neutral: "bg-border-strong", good: "bg-strong", warn: "bg-possible", bad: "bg-danger" };

const isRole = (value: unknown): value is Role => typeof value === "string" && Object.hasOwn(ROLES, value);
const show = (value: unknown) => (isRole(value) ? ROLES[value] : typeof value === "string" ? value : null);

/** "from Recruiter to Admin" when the API sent a before/after pair. */
function change(detail: unknown): string | null {
  if (!detail || typeof detail !== "object") return null;
  const { from, to } = detail as Record<string, unknown>;
  const [before, after] = [show(from), show(to)];
  return before && after ? `from ${before} to ${after}` : after ? `to ${after}` : null;
}

/** How one event reads: label, colour, any before/after change and who did it (when not the subject). */
export function describeEvent(event: UserEvent, subjectName?: string) {
  const known = ACTIONS[event.action] ?? { label: event.action.replaceAll("_", " "), tone: "neutral" as const };
  const by = event.actorName && event.actorName !== subjectName ? event.actorName : null;
  return { ...known, dot: DOT[known.tone], extra: change(event.detail), by };
}

/** An audit trail, newest first. `subject` is whose log it is, so their own actions read without a name. */
export function ActivityList({ events, subjectName, empty = "No activity yet." }: { events: UserEvent[]; subjectName?: string; empty?: string }) {
  if (!events.length) return <p className="py-6 text-center text-sm text-ink-muted">{empty}</p>;
  return (
    <ol className="flex flex-col">
      {events.map((event, index) => {
        const { label, dot, extra, by } = describeEvent(event, subjectName);
        return (
          <li key={event.id} className="relative flex gap-3 pb-4 last:pb-0">
            {index < events.length - 1 ? <span aria-hidden className="absolute top-3 bottom-0 left-[3.5px] w-px bg-border" /> : null}
            <span aria-hidden className={cn("relative mt-1.5 size-2 shrink-0 rounded-full ring-4 ring-surface", dot)} />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-ink">
                {label}
                {extra ? <span className="text-ink-muted"> {extra}</span> : null}
                {by ? <span className="text-ink-muted"> · by {by}</span> : null}
              </p>
              <p className="text-xs text-ink-muted">
                <time dateTime={event.at} title={formatDateTime(event.at)} suppressHydrationWarning>
                  {formatRelative(event.at)}
                </time>
                {event.ip ? <span> · {event.ip.replace(/^::ffff:/, "")}</span> : null}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
