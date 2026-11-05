"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { saveSyncScheduleAction } from "@/lib/actions/sync";
import { SYNC_TIMEZONES, syncScheduleFormSchema, WEEKDAYS } from "@/lib/schemas/sync-api";
import type { SyncScheduleForm } from "@/lib/types";
import { describeSchedule, lowerFirst, timezoneLabel } from "./schedule-summary";

const FREQUENCIES = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
] as const;

type ScheduleDialogProps = { open: boolean; onOpenChange: (open: boolean) => void; initial: SyncScheduleForm };

export function ScheduleDialog({ open, onOpenChange, initial }: ScheduleDialogProps) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  // Start from the saved schedule every time the dialog opens, however it was opened.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setForm(initial);
      setError(null);
    }
  }
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const set = <K extends keyof SyncScheduleForm>(key: K, value: SyncScheduleForm[K]) => setForm((current) => ({ ...current, [key]: value }));

  const save = () => {
    const parsed = syncScheduleFormSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the schedule.");
      return;
    }
    startTransition(async () => {
      const result = await saveSyncScheduleAction(parsed.data);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success(parsed.data.enabled ? `Scheduled: ${lowerFirst(describeSchedule(parsed.data))}` : "Schedule saved (off)");
      onOpenChange(false);
      router.refresh();
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Sync schedule"
        description="The server starts the sync in the background at this time, even when nobody is signed in."
        footer={
          <>
            <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={pending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={save} disabled={pending}>
              {pending ? <Loader2 className="animate-spin" /> : null} Save schedule
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4 rounded-lg border border-border px-3 py-2.5">
            <Label htmlFor="schedule-enabled" className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-ink">Scheduled syncs</span>
              <span className="text-xs font-normal text-ink-muted">{form.enabled ? "On" : "Off: syncs only run when started by hand"}</span>
            </Label>
            <Switch id="schedule-enabled" checked={form.enabled} onCheckedChange={(checked) => set("enabled", checked)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-ink">Repeat</span>
            <SegmentedControl aria-label="Repeat" options={FREQUENCIES} value={form.frequency} onValueChange={(value) => set("frequency", value)} className="self-start" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {form.frequency === "weekly" ? (
              <Field id="schedule-weekday" label="Day">
                {(aria) => (
                  <Select
                    {...aria}
                    value={String(form.weekday)}
                    onValueChange={(value) => set("weekday", Number(value))}
                    options={WEEKDAYS.map((day, index) => ({ value: String(index), label: day }))}
                  />
                )}
              </Field>
            ) : null}
            <Field id="schedule-time" label="Time">
              {(aria) => <Input {...aria} type="time" step={60} value={form.time} onChange={(event) => set("time", event.target.value)} />}
            </Field>
            <Field id="schedule-timezone" label="Time zone" className="sm:col-span-2">
              {(aria) => (
                <Select
                  {...aria}
                  value={form.timezone}
                  onValueChange={(value) => set("timezone", value)}
                  options={SYNC_TIMEZONES.map((zone) => ({ value: zone.value, label: zone.label }))}
                />
              )}
            </Field>
          </div>
          <p className="rounded-md bg-surface-sunken px-3 py-2 text-xs text-ink-muted">
            {describeSchedule(form)}, {timezoneLabel(form.timezone)} time.
          </p>
          {error ? (
            <p role="alert" className="text-sm font-medium text-danger">
              {error}
            </p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
