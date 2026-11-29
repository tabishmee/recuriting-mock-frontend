"use client";

import { Ban, Pause, Play, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cancelScheduledEmailsAction, refreshEmailTrackingAction, setEmailPausedAction } from "@/lib/actions/email";
import { formatNumber } from "@/lib/utils/format";

type EmailActionsProps = { campaignId: string; paused: boolean; pending: number };

/** Refresh tracking, pause/resume sending and cancel what is still scheduled. */
export function EmailActions({ campaignId, paused, pending }: EmailActionsProps) {
  const [busy, setBusy] = useState<"refresh" | "pause" | "cancel" | null>(null);
  const [confirming, setConfirming] = useState(false);
  // Set outside a transition on purpose: a transition would hold the spinner back until the work was done.
  const run = async (kind: NonNullable<typeof busy>, task: () => Promise<void>) => {
    setBusy(kind);
    try {
      await task();
    } finally {
      setBusy(null);
    }
  };

  const refreshTracking = () =>
    run("refresh", async () => {
      const result = await refreshEmailTrackingAction();
      if (!result.ok) toast.error(result.error);
      else toast.success("Tracking refreshed", { description: result.data ? `${formatNumber(result.data)} new events` : "No new events" });
    });

  const togglePaused = () =>
    run("pause", async () => {
      const result = await setEmailPausedAction(campaignId, !paused);
      if (!result.ok) toast.error(result.error);
      else toast.success(paused ? "Sending resumed" : "Sending paused", { description: paused ? undefined : "Scheduled emails wait until you resume." });
    });

  const cancelScheduled = () =>
    run("cancel", async () => {
      const result = await cancelScheduledEmailsAction(campaignId);
      setConfirming(false);
      if (!result.ok) toast.error(result.error);
      else toast.success(`Cancelled ${formatNumber(result.data)} scheduled ${result.data === 1 ? "email" : "emails"}`);
    });


  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="ghost" onClick={refreshTracking} loading={busy === "refresh"} disabled={busy !== null}>
        <RefreshCw /> {busy === "refresh" ? "Refreshing…" : "Refresh tracking"}
      </Button>
      <Button size="sm" onClick={togglePaused} loading={busy === "pause"} disabled={busy !== null}>
        {paused ? <Play /> : <Pause />}
        {busy === "pause" ? (paused ? "Resuming…" : "Pausing…") : paused ? "Resume sending" : "Pause sending"}
      </Button>
      <Button size="sm" className="hover:text-danger" onClick={() => setConfirming(true)} disabled={busy !== null || pending === 0}>
        <Ban /> Cancel scheduled
      </Button>
      <Dialog open={confirming} onOpenChange={(open) => (busy ? null : setConfirming(open))}>
        <DialogContent
          title="Cancel scheduled emails?"
          description="This can't be undone."
          footer={
            <>
              <Button variant="secondary" onClick={() => setConfirming(false)} disabled={busy === "cancel"}>
                Keep them
              </Button>
              <Button variant="danger" onClick={cancelScheduled} loading={busy === "cancel"}>
                <Ban /> {busy === "cancel" ? "Cancelling…" : `Cancel ${formatNumber(pending)} ${pending === 1 ? "email" : "emails"}`}
              </Button>
            </>
          }
        >
          <p className="text-sm text-ink-muted">
            The {formatNumber(pending)} {pending === 1 ? "email" : "emails"} still waiting in this campaign won&apos;t be sent. Emails already sent
            and their tracking stay. These people stay in the sequence, so Send email won&apos;t add them again.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
