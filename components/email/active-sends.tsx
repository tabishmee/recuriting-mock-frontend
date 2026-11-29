"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { listActiveEmailBatchesAction } from "@/lib/actions/email";
import type { EmailBatch } from "@/lib/data/email";
import { formatNumber } from "@/lib/utils/format";
import { Spinner } from "@/components/ui/spinner";

/** Sends the worker is still preparing; polls while any run and refreshes the tab when one finishes. */
export function ActiveSends({ campaignId, initial }: { campaignId: string; initial: EmailBatch[] }) {
  const router = useRouter();
  const [batches, setBatches] = useState(initial);
  const [seen, setSeen] = useState(initial);
  // New server data (e.g. after a refresh) replaces what's shown.
  if (initial !== seen) {
    setSeen(initial);
    setBatches(initial);
  }

  const active = batches.length > 0;
  useEffect(() => {
    if (!active) return;
    let stop = false;
    const timer = setInterval(async () => {
      const next = await listActiveEmailBatchesAction(campaignId);
      if (stop || !next.ok) return;
      setBatches((current) => {
        // One finished: reload the tab so its recipients and totals appear.
        if (next.data.length < current.length) router.refresh();
        return next.data;
      });
    }, 2000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [active, campaignId, router]);

  if (!active) return null;
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-2 rounded-lg border border-accent/30 bg-accent-soft/40 px-4 py-3">
      {batches.map((batch) => {
        const percent = batch.total ? Math.round((batch.processed / batch.total) * 100) : 0;
        return (
          <div key={batch.id} className="flex flex-col gap-1.5">
            <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink">
              <Spinner className="text-accent" />
              <span className="font-medium">Preparing emails in the background</span>
              <span className="text-ink-muted tabular-nums">
                {batch.total === null ? "starting…" : `${formatNumber(batch.processed)} of ${formatNumber(batch.total)} profiles`}
                {` · sent by ${batch.requestedBy}`}
              </span>
            </p>
            <div className="h-1 overflow-hidden rounded-full bg-surface" aria-hidden>
              <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${Math.max(3, percent)}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
