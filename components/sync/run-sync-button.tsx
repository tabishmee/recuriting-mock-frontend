"use client";

import { Eye, Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { startSyncAction } from "@/lib/actions/sync";
import { cn } from "@/lib/utils/cn";

const MODES = [
  { dryRun: false, icon: RefreshCw, title: "Sync now", text: "Import new and changed profiles from Zoho into the database." },
  { dryRun: true, icon: Eye, title: "Preview only", text: "See how many profiles would be added or changed. Nothing is saved." },
] as const;

type RunSyncButtonProps = { running: boolean; canRun: boolean; disabledReason?: string };

/** Starts a sync or a preview; it runs in the background on the server. */
export function RunSyncButton({ running, canRun, disabledReason: blocked }: RunSyncButtonProps) {
  const [open, setOpen] = useState(false);
  const [dryRun, setDryRun] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const start = () =>
    startTransition(async () => {
      const result = await startSyncAction({ dryRun });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(dryRun ? "Preview started. Results appear here when it finishes." : "Sync started. You can keep working.");
      setOpen(false);
      router.refresh();
    });

  const disabledReason = blocked ?? (running ? "A sync is already running" : !canRun ? "Viewers can't start a sync" : undefined);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="primary" disabled={Boolean(disabledReason)} title={disabledReason}>
          {running ? <Loader2 className="animate-spin" /> : <RefreshCw />}
          {running ? "Sync running…" : "Run sync"}
        </Button>
      </DialogTrigger>
      <DialogContent
        title="Run a Zoho sync"
        description="Runs in the background, so the app stays fast while it works (usually under a minute)."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={pending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={start} disabled={pending}>
              {pending ? <Loader2 className="animate-spin" /> : null}
              {dryRun ? "Start preview" : "Start sync"}
            </Button>
          </>
        }
      >
        <div role="radiogroup" aria-label="Sync type" className="flex flex-col gap-2">
          {MODES.map((mode) => {
            const selected = mode.dryRun === dryRun;
            const Icon = mode.icon;
            return (
              <button
                key={mode.title}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setDryRun(mode.dryRun)}
                className={cn(
                  "flex items-start gap-3 rounded-lg border p-3 text-left transition-colors duration-150",
                  selected ? "border-accent bg-accent-soft" : "border-border hover:border-border-strong",
                )}
              >
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-md", selected ? "bg-accent text-accent-foreground" : "bg-surface-sunken text-ink-muted")}>
                  <Icon aria-hidden className="size-4" />
                </span>
                <span>
                  <span className="block text-sm font-medium text-ink">{mode.title}</span>
                  <span className="block text-xs text-ink-muted">{mode.text}</span>
                </span>
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
