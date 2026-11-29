"use client";

import { useEffect, useState } from "react";
import { ActivityList } from "@/components/account/activity-list";
import { Avatar } from "@/components/layout/avatar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { loadUserActivityAction } from "@/lib/actions/users";
import type { User, UserEvent } from "@/lib/types";
import { formatDate, formatRelative } from "@/lib/utils/format";
import { UserStatusBadge } from "./user-status-badge";

type Loaded = { userId: string; events: UserEvent[] | null; error: string | null };

/** Side sheet with one person's audit log, loaded when it opens. */
export function UserActivitySheet({ user, onClose }: { user: User | null; onClose: () => void }) {
  // Keep the last person while the sheet animates closed, so its contents don't blank out.
  const [shown, setShown] = useState(user);
  if (user && user !== shown) setShown(user);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    loadUserActivityAction(userId).then((result) => {
      if (!cancelled) setLoaded({ userId, events: result.ok ? result.data : null, error: result.ok ? null : result.error });
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const current = loaded && loaded.userId === shown?.id ? loaded : null;

  return (
    <Sheet open={user !== null} onOpenChange={(open) => (open ? null : onClose())}>
      {shown ? (
        <SheetContent
          title={shown.name}
          description={shown.email}
          icon={<Avatar name={shown.name} color={shown.avatarColor} className="size-10 text-sm" />}
          headerMeta={
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-ink-muted">
              <UserStatusBadge user={shown} />
              <span>Joined {formatDate(shown.createdAt)}</span>
              <span>Last active {formatRelative(shown.lastActiveAt).toLowerCase()}</span>
            </div>
          }
        >
          <h3 className="mb-4 text-sm font-semibold text-ink">Activity</h3>
          {!current ? (
            <div role="status" aria-label="Loading activity" className="flex flex-col gap-4">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="flex gap-3">
                  <Skeleton className="mt-1 size-2 rounded-full" />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : current.events ? (
            <ActivityList events={current.events} subjectName={shown.name} empty="Nothing recorded for this person yet." />
          ) : (
            <p className="text-sm text-danger">{current.error}</p>
          )}
        </SheetContent>
      ) : null}
    </Sheet>
  );
}
