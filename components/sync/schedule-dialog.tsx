"use client";

import { CalendarClock, CalendarDays, Check, Loader2, Repeat } from "lucide-react";
import { useRouter } from "next/navigation";
import { ToggleGroup } from "radix-ui";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { TimePicker } from "@/components/ui/time-picker";
import { saveSyncScheduleAction } from "@/lib/actions/sync";
import { SYNC_TIMEZONES, syncScheduleFormSchema, WEEKDAYS } from "@/lib/schemas/sync-api";
import type { SyncScheduleForm } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { formatClock12 } from "@/lib/utils/format";
import { describeSchedule, lowerFirst, timezoneLabel } from "./schedule-summary";

const FREQUENCIES = [
  { value: "daily", label: "Daily", hint: "Once every day", icon: Repeat },
  { value: "weekly", label: "Weekly", hint: "One day each week", icon: CalendarDays },
] as const;

const isFrequency = (value: string): value is SyncScheduleForm["frequency"] => FREQUENCIES.some((option) => option.value === value);

const labelClassName = "text-sm font-medium text-ink";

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

  const clock12 = formatClock12(form.time);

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
          <label
            htmlFor="schedule-enabled"
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors duration-200",
              form.enabled ? "border-accent/30 bg-accent-soft" : "border-border bg-surface-muted",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-lg transition-colors duration-200",
                form.enabled ? "bg-accent text-accent-foreground" : "bg-surface-sunken text-ink-muted",
              )}
            >
              <CalendarClock className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">Scheduled syncs</span>
              <span className="block text-xs text-ink-muted">
                {form.enabled ? "On: the sync runs by itself at the time below" : "Off: syncs only run when started by hand"}
              </span>
            </span>
            <Switch id="schedule-enabled" checked={form.enabled} onCheckedChange={(checked) => set("enabled", checked)} />
          </label>

          <div className="flex flex-col gap-1.5">
            <span id="schedule-repeat" className={labelClassName}>
              Repeat
            </span>
            <ToggleGroup.Root
              type="single"
              aria-labelledby="schedule-repeat"
              value={form.frequency}
              onValueChange={(value) => (isFrequency(value) ? set("frequency", value) : null)}
              className="grid grid-cols-2 gap-3"
            >
              {FREQUENCIES.map(({ value, label, hint, icon: Icon }) => (
                <ToggleGroup.Item
                  key={value}
                  value={value}
                  className="group flex items-center gap-3 rounded-xl border border-border bg-surface p-3 text-left shadow-card transition-colors duration-150 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent data-[state=on]:border-accent data-[state=on]:bg-accent-soft"
                >
                  <span
                    aria-hidden
                    className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-sunken text-ink-muted group-data-[state=on]:bg-surface group-data-[state=on]:text-accent"
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink">{label}</span>
                    <span className="block truncate text-xs text-ink-muted">{hint}</span>
                  </span>
                  <span
                    aria-hidden
                    className="grid size-4 shrink-0 place-items-center rounded-full border border-border-strong text-transparent group-data-[state=on]:border-accent group-data-[state=on]:bg-accent group-data-[state=on]:text-accent-foreground"
                  >
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                </ToggleGroup.Item>
              ))}
            </ToggleGroup.Root>
          </div>

          {form.frequency === "weekly" ? (
            <div className="flex flex-col gap-1.5">
              <span id="schedule-weekday" className={labelClassName}>
                Day
              </span>
              <ToggleGroup.Root
                type="single"
                aria-labelledby="schedule-weekday"
                value={String(form.weekday)}
                onValueChange={(value) => (value ? set("weekday", Number(value)) : null)}
                className="grid grid-cols-7 gap-1.5"
              >
                {WEEKDAYS.map((day, index) => (
                  <ToggleGroup.Item
                    key={day}
                    value={String(index)}
                    aria-label={day}
                    className="h-9 rounded-lg border border-border bg-surface text-xs font-medium text-ink shadow-card transition-colors duration-150 hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent data-[state=on]:border-accent data-[state=on]:bg-accent data-[state=on]:text-accent-foreground"
                  >
                    {day.slice(0, 3)}
                  </ToggleGroup.Item>
                ))}
              </ToggleGroup.Root>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[12.5rem_minmax(0,1fr)]">
            <Field id="schedule-time" label="Time">
              {(aria) => <TimePicker {...aria} value={form.time} onChange={(value) => set("time", value)} />}
            </Field>
            <Field id="schedule-timezone" label="Time zone">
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

          <p className="flex items-start gap-2.5 rounded-lg bg-surface-sunken px-3 py-2.5 text-xs leading-5 text-ink-muted">
            <CalendarClock aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>
              <span className="font-medium text-ink">{describeSchedule(form)}</span>
              {clock12 ? ` (${clock12})` : ""}, {timezoneLabel(form.timezone)} time.
              {form.enabled ? "" : " Scheduled syncs are off, so nothing runs until you turn them on."}
            </span>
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
