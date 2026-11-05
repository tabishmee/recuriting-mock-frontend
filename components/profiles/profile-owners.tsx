import { Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProfileDetail } from "@/lib/types";
import { emailLink, phoneLink } from "./profile-values";

const initials = (name: string | null) =>
  (name ?? "?")
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");

/** Owners on file, one per row of the Zoho report. */
export function ProfileOwnersCard({ owners }: { owners: ProfileDetail["owners"] }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Users aria-hidden className="size-4 text-ink-muted" />
            Owners
            <span className="text-sm font-normal text-ink-muted tabular-nums">{owners.length}</span>
          </CardTitle>
          <CardDescription>Names are shown as Last-First, as stored in Zoho.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        {owners.length ? (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {owners.map((owner) => (
              <li
                key={`${owner.name}|${owner.email}|${owner.phone}`}
                className="flex min-w-0 items-start gap-3 rounded-lg border border-border bg-surface-muted p-3"
              >
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-semibold text-accent"
                >
                  {initials(owner.name)}
                </span>
                <div className="min-w-0 space-y-0.5 text-sm">
                  <p className="truncate font-medium text-ink">{owner.name ?? "Name not on file"}</p>
                  <p className="truncate">{emailLink(owner.email) ?? <span className="text-ink-subtle">No email</span>}</p>
                  <p className="truncate">{phoneLink(owner.phone) ?? <span className="text-ink-subtle">No phone</span>}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-muted">No owners on file for this profile.</p>
        )}
      </CardContent>
    </Card>
  );
}
