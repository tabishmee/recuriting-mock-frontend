"use client";

import { AlertCircle, ArrowRight, CheckCircle2, Clock, Mail, Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { getEmailBatchAction, loadSendDialogAction, sendCampaignEmailAction, type SendDialogData } from "@/lib/actions/email";
import type { ResultTab } from "@/lib/data/campaign-results";
import type { EmailBatch, SendCounts } from "@/lib/data/email";
import { cumulativeDays } from "@/lib/email/sequence";
import { SEND_TABS } from "@/lib/schemas/email-api";
import { cn } from "@/lib/utils/cn";
import { formatNumber } from "@/lib/utils/format";
import { TestModeBanner } from "./test-mode-banner";
import { Spinner } from "@/components/ui/spinner";

type SendTab = (typeof SEND_TABS)[number];
type Choice = "selected" | "tab";

type SendEmailDialogProps = {
  campaignId: string;
  tab: ResultTab;
  tabLabel: string;
  tabCount: number;
  selectedIds: string[];
  /** Called after a successful send (e.g. to clear the selection). */
  onSent: () => void;
};

const isSendTab = (tab: ResultTab): tab is SendTab => (SEND_TABS as readonly string[]).includes(tab);
const plural = (count: number, word: string) => `${formatNumber(count)} ${word}${count === 1 ? "" : "s"}`;

const RESULT_ROWS: { key: Exclude<keyof SendCounts, "scheduled">; label: string }[] = [
  { key: "alreadyInSequence", label: "Already in the sequence (never emailed twice)" },
  { key: "noEmail", label: "No usable email" },
  { key: "blockedByTestMode", label: "Skipped by test mode" },
  { key: "suppressed", label: "Bounced or unsubscribed before" },
  { key: "notFound", label: "Profile no longer exists" },
];

type OptionButtonProps = { active: boolean; disabled?: boolean; onClick: () => void; title: string; hint: string };

function OptionButton({ active, disabled, onClick, title, hint }: OptionButtonProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-lg border p-3 text-left transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50",
        active ? "border-accent bg-accent-soft" : "border-border hover:border-border-strong",
      )}
    >
      <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded-full border", active ? "border-accent" : "border-border-strong")}>
        {active ? <span className="size-2 rounded-full bg-accent" /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-ink tabular-nums">{title}</span>
        <span className="block truncate text-xs text-ink-muted">{hint}</span>
      </span>
    </button>
  );
}

function SequenceLine({ steps }: { steps: { label: string; delayDays: number }[] }) {
  const days = cumulativeDays(steps);
  return (
    <ol className="flex flex-wrap items-center gap-1.5 text-xs">
      {steps.map((step, index) => (
        <li key={`${step.label}-${index}`} className="flex items-center gap-1.5">
          {index > 0 ? <ArrowRight aria-hidden className="size-3 text-ink-subtle" /> : null}
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-muted px-2 py-1">
            <span className="font-semibold text-ink tabular-nums">Day {days[index]}</span>
            <span className="text-ink-muted">{step.label}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function LoadingBody() {
  return (
    <div className="flex flex-col gap-3" aria-label="Loading" role="status">
      <Skeleton className="h-9 w-full" />
      <div className="grid grid-cols-2 gap-2">
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

function ResultBody({ result }: { result: SendCounts }) {
  const others = RESULT_ROWS.filter((row) => result[row.key] > 0);
  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 text-sm text-ink">
        <CheckCircle2 aria-hidden className={cn("size-5 shrink-0", result.scheduled ? "text-strong" : "text-ink-subtle")} />
        {result.scheduled
          ? `${plural(result.scheduled, "profile")} will get the email. The first one goes out within a few minutes.`
          : "No new emails were scheduled."}
      </p>
      {others.length ? (
        <dl className="divide-y divide-border rounded-lg border border-border text-sm">
          {others.map((row) => (
            <div key={row.key} className="flex items-center justify-between gap-3 px-3 py-2">
              <dt className="text-ink-muted">{row.label}</dt>
              <dd className="font-medium text-ink tabular-nums">{formatNumber(result[row.key])}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

/** While the worker prepares the send: a progress bar, and a note that closing the window is fine. */
function ProgressBody({ batch }: { batch: EmailBatch }) {
  const percent = batch.total ? Math.round((batch.processed / batch.total) * 100) : 0;
  return (
    <div className="flex flex-col gap-3" role="status" aria-live="polite">
      <p className="flex items-center gap-2 text-sm text-ink">
        <Spinner className="text-accent" />
        {batch.status === "queued" || batch.total === null
          ? "Starting in the background…"
          : `Preparing emails: ${formatNumber(batch.processed)} of ${plural(batch.total, "profile")}`}
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-sunken" aria-hidden>
        <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${Math.max(4, percent)}%` }} />
      </div>
      <p className="text-xs text-ink-muted">
        You can close this window and keep working. Sending continues in the background, and the Email tab shows its progress.
      </p>
    </div>
  );
}

const finished = (batch: EmailBatch | null) => batch?.status === "done" || batch?.status === "failed";

/** Starts the campaign's email sequence for the ticked rows or everyone in the current tab. */
export function SendEmailDialog({ campaignId, tab, tabLabel, tabCount, selectedIds, onSent }: SendEmailDialogProps) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<SendDialogData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [choice, setChoice] = useState<Choice>("tab");
  const [batch, setBatch] = useState<EmailBatch | null>(null);
  const [loading, startLoading] = useTransition();
  const [sending, startSending] = useTransition();

  const sendTab = isSendTab(tab) ? tab : null;
  const count = choice === "selected" ? selectedIds.length : sendTab ? tabCount : 0;

  const openDialog = (next: boolean) => {
    setOpen(next);
    if (!next) return;
    setBatch(null);
    setLoadError(null);
    setChoice(selectedIds.length || !sendTab ? "selected" : "tab");
    startLoading(async () => {
      const loaded = await loadSendDialogAction(campaignId);
      if (loaded.ok) setData(loaded.data);
      else setLoadError(loaded.error);
    });
  };

  const send = () =>
    startSending(async () => {
      const target =
        choice === "selected" ? { mode: "selected" as const, profileIds: selectedIds } : { mode: "tab" as const, tab: sendTab ?? "all" };
      const sent = await sendCampaignEmailAction({ campaignId, target });
      if (!sent.ok) {
        toast.error(sent.error);
        return;
      }
      setBatch(sent.data);
      onSent();
    });

  // Follow the send while the window is open; once it finishes, show what happened.
  const batchId = batch?.id;
  const running = Boolean(batch) && !finished(batch);
  useEffect(() => {
    if (!open || !batchId || !running) return;
    let stop = false;
    const timer = setInterval(async () => {
      const next = await getEmailBatchAction(campaignId, batchId);
      if (stop || !next.ok || !next.data) return;
      setBatch(next.data);
      if (next.data.status === "done" && next.data.counts) {
        const scheduled = next.data.counts.scheduled;
        if (scheduled) toast.success(`Emails scheduled for ${plural(scheduled, "profile")}`);
        else toast.info("No new emails scheduled", { description: "Everyone chosen was already emailed, skipped or has no email." });
      }
    }, 1000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [open, batchId, running, campaignId]);

  const steps = data?.preview?.steps ?? [];
  const waiting = data && (data.campaignStatus !== "active" || data.paused);
  const canSend = Boolean(data?.preview) && count > 0 && !sending;

  return (
    <Dialog open={open} onOpenChange={openDialog}>
      <Button variant="primary" size="sm" onClick={() => openDialog(true)}>
        <Send /> Send email
      </Button>
      <DialogContent
        title={
          !batch
            ? "Send email"
            : batch.status === "failed"
              ? "Couldn't prepare the emails"
              : batch.status !== "done"
                ? "Sending in the background"
                : batch.counts?.scheduled
                  ? "Emails scheduled"
                  : "No new emails to send"
        }
        description={batch ? undefined : "Starts this campaign's emails. Nobody is ever emailed twice."}
        className="max-w-2xl"
        footer={
          batch ? (
            <>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                {running ? "Close, keep sending" : "Close"}
              </Button>
              <Button asChild variant="primary">
                <Link href={`/campaigns/${campaignId}/email`} onClick={() => setOpen(false)}>
                  <Mail /> Open Email tab
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setOpen(false)} disabled={sending}>
                Cancel
              </Button>
              <Button variant="primary" onClick={send} disabled={!canSend} loading={sending}>
                <Send />
                {sending ? "Starting…" : count ? `Send to ${plural(count, "profile")}` : "Send"}
              </Button>
            </>
          )
        }
      >
        {batch ? (
          batch.status === "failed" ? (
            <p className="flex items-start gap-2 text-sm text-danger">
              <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
              {batch.error ?? "Something went wrong. Try again in a minute."}
            </p>
          ) : batch.status === "done" && batch.counts ? (
            <ResultBody result={batch.counts} />
          ) : (
            <ProgressBody batch={batch} />
          )
        ) : loading || (!data && !loadError) ? (
          <LoadingBody />
        ) : loadError || !data ? (
          <p className="text-sm text-danger">{loadError ?? "Couldn't load the email for this campaign."}</p>
        ) : (
          <div className="flex flex-col gap-4">
            <TestModeBanner status={data.status} />
            {waiting ? (
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <Clock aria-hidden className="size-3.5 shrink-0 text-possible" />
                {data.paused
                  ? "Sending is paused for this campaign. Emails are scheduled now and go out when you resume."
                  : "This campaign isn't active. Emails are scheduled now and go out once it's active."}
              </p>
            ) : null}
            <div role="radiogroup" aria-label="Who gets the email" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <OptionButton
                active={choice === "selected"}
                disabled={!selectedIds.length}
                onClick={() => setChoice("selected")}
                title={`Selected profiles (${formatNumber(selectedIds.length)})`}
                hint={selectedIds.length ? "The rows you ticked" : "Tick rows in the table first"}
              />
              <OptionButton
                active={choice === "tab"}
                disabled={!sendTab || tabCount === 0}
                onClick={() => setChoice("tab")}
                title={`Everyone in this tab (${formatNumber(sendTab ? tabCount : 0)})`}
                hint={sendTab ? tabLabel : "Not qualified profiles can't be emailed"}
              />
            </div>
            {data.preview ? (
              <>
                <section aria-label="Sequence" className="flex flex-col gap-1.5">
                  <h3 className="text-xs font-medium text-ink-muted">Sequence · each wait counts from the previous email</h3>
                  <SequenceLine steps={steps} />
                </section>
                <section aria-label="Preview of the first email" className="overflow-hidden rounded-lg border border-border">
                  <div className="flex items-baseline justify-between gap-3 border-b border-border bg-surface-muted px-3 py-2">
                    <p className="min-w-0 truncate text-sm font-medium text-ink">{data.preview.subject}</p>
                    <span className="shrink-0 text-xs text-ink-muted">Step 1 · test profile</span>
                  </div>
                  {/* Rendered by the API; sandboxed with no scripts, forms or navigation. */}
                  <iframe title="Email preview" sandbox="" srcDoc={data.preview.html} className="block h-72 w-full bg-surface" />
                </section>
              </>
            ) : (
              <p className="text-sm text-danger">{data.previewError ?? "This campaign has no email template or drip sequence."}</p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
