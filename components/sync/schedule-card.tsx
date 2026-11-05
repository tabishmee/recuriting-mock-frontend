"use client";

import { CalendarClock, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { saveSyncScheduleAction } from "@/lib/actions/sync";
import type { SyncSchedule, SyncScheduleForm } from "@/lib/types";
import { formatInZone } from "@/lib/utils/format";
import { ScheduleDialog } from "./schedule-dialog";
import { describeSchedule, lowerFirst, timezoneLabel } from "./schedule-summary";

const toForm = ({ enabled, frequency, time, weekday, timezone }: SyncSchedule): SyncScheduleForm => ({ enabled, frequency, time, weekday, timezone });

/** The background schedule: on/off right here, everything else in the dialog. */
type ScheduleCardProps = { schedule: SyncSchedule; canEdit: boolean; lockedReason?: string };

export function ScheduleCard({ schedule, canEdit, lockedReason }: ScheduleCardProps) {
  const [enabled, setEnabled] = useOptimistic(schedule.enabled);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [, startTransition] = useTransition();
  const router = useRouter();

  const toggle = (next: boolean) =>
    startTransition(async () => {
      setEnabled(next);
      const result = await saveSyncScheduleAction({ ...toForm(schedule), enabled: next });
      if (result.ok) toast.success(next ? "Scheduled syncs are on" : "Scheduled syncs are off");
      else toast.error(result.error);
      router.refresh();
    });

  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className={`grid size-8 place-items-center rounded-lg ${enabled ? "bg-accent-soft text-accent" : "bg-surface-sunken text-ink-muted"}`}>
            <CalendarClock aria-hidden className="size-4" />
          </span>
          <p className="text-sm font-medium text-ink-muted">Schedule</p>
        </div>
        <Switch
          checked={enabled}
          onCheckedChange={toggle}
          disabled={!canEdit}
          aria-label={enabled ? "Turn scheduled syncs off" : "Turn scheduled syncs on"}
          title={lockedReason ?? (canEdit ? undefined : "Only administrators can change the schedule")}
        />
      </div>
      <div>
        <p className="text-lg font-semibold tracking-tight text-ink">{enabled ? describeSchedule(schedule) : "Off"}</p>
        <p className="text-xs text-ink-muted">
          {enabled ? `${timezoneLabel(schedule.timezone)} time` : `When on: ${lowerFirst(describeSchedule(schedule))}`}
        </p>
      </div>
      <div className="mt-auto flex items-end justify-between gap-2 text-xs text-ink-muted">
        <span>
          {enabled && schedule.nextRunAt ? (
            <>
              Next run <span className="font-medium text-ink">{formatInZone(schedule.nextRunAt, schedule.timezone)}</span>
            </>
          ) : (
            "Syncs run only when started by hand"
          )}
        </span>
        {canEdit ? (
          <Button variant="ghost" size="sm" onClick={() => setDialogOpen(true)} className="-mr-2 -mb-1">
            <Pencil /> Edit
          </Button>
        ) : null}
      </div>
      <ScheduleDialog open={dialogOpen} onOpenChange={setDialogOpen} initial={toForm(schedule)} />
    </Card>
  );
}
