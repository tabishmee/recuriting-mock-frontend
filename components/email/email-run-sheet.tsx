"use client";

import { AlertCircle, CircleAlert, Clock, Loader2, Mail, ShieldCheck, ThumbsDown, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CHART_COLORS } from "@/config/chart-colors";
import { DetailList, DetailRow, QUIET_FILL, RunBreakdown, RunTimeline, SectionTitle, StatTile } from "@/components/sync/run-sheet-parts";
import { CopyButton } from "@/components/sync/copy-button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { EmailRunDetail } from "@/lib/data/email";
import { formatDateTime, formatNumber } from "@/lib/utils/format";
import { EmailRunStatusBadge, runTargetLabel } from "./email-run-parts";

/** Why profiles in the request did not get the email, in the order the worker checks them. */
const SKIPPED: { key: string; label: string }[] = [
  { key: "alreadyInSequence", label: "Already being emailed" },
  { key: "noEmail", label: "No usable email" },
  { key: "suppressed", label: "Unsubscribed or bounced before" },
  { key: "blockedByTestMode", label: "Held back by test mode" },
  { key: "notFound", label: "No longer in the results" },
];

const ISSUE_LABEL: Record<string, string> = { bounced: "Bounced", failed: "Not sent", blocked: "Blocked" };

/** Where every recipient got to; each one is counted once, at the furthest point they reached. */
function recipientParts(run: EmailRunDetail) {
  const clicked = run.clicked;
  const opened = Math.max(0, run.opened - clicked);
  const delivered = Math.max(0, run.delivered - run.opened);
  const issues = Math.min(run.issues, Math.max(0, run.recipients - run.delivered));
  const waiting = Math.max(0, run.recipients - run.delivered - issues);
  return [
    { label: "Clicked", hint: "Opened the email and clicked a link", value: clicked, color: CHART_COLORS.strong },
    { label: "Opened", hint: "Opened the email but didn't click", value: opened, color: CHART_COLORS.info },
    { label: "Delivered", hint: "Reached the inbox, not opened yet", value: delivered, color: CHART_COLORS.possible },
    { label: "Not delivered yet", hint: "Still sending, or no delivery report yet", value: waiting, color: QUIET_FILL },
    { label: "Issues", hint: "Bounced, blocked or failed to send", value: issues, color: "var(--danger)" },
  ];
}

/** Live progress while the worker turns the request into scheduled emails. */
function PreparingCard({ processed, total }: { processed: number; total: number | null }) {
  const percent = total ? Math.min(100, Math.round((processed / total) * 100)) : 0;
  return (
    <section className="rounded-xl border border-border bg-surface-muted p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-medium text-ink">
          <Loader2 aria-hidden className="size-4 animate-spin text-info" />
          {total !== null ? "Preparing emails" : "Waiting to start"}
        </p>
        {total !== null ? <span className="text-sm font-semibold text-ink tabular-nums">{percent}%</span> : null}
      </div>
      <div role="progressbar" aria-label="Profiles checked" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="mt-3 h-2 overflow-hidden rounded-full bg-border">
        <div className="h-full rounded-full bg-info transition-[width] duration-500" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        {total !== null ? `${formatNumber(processed)} of ${formatNumber(total)} profiles checked · ` : ""}
        Runs in the background and updates by itself.
      </p>
    </section>
  );
}

/** Side panel for one email send: who received it, what they did, and anything that went wrong. */
export function EmailRunSheet({ campaignId, run, onClose }: { campaignId: string; run: EmailRunDetail | null; onClose: () => void }) {
  // Keep showing the last send while the panel animates closed.
  const [shown, setShown] = useState(run);
  if (run && run !== shown) setShown(run);
  const current = run ?? shown;
  if (!current) return null;

  const preparing = current.status === "queued" || current.status === "running";
  const failed = current.status === "failed";
  const counts = current.counts ?? {};
  const skipped = SKIPPED.map((item) => ({ ...item, value: counts[item.key as keyof typeof counts] ?? 0 })).filter((item) => item.value > 0);
  const batchId = current.key.startsWith("b:") ? current.key.slice(2) : null;
  const durationMs = current.finishedAt ? Math.max(0, new Date(current.finishedAt).getTime() - new Date(current.startedAt).getTime()) : null;

  return (
    <Sheet open={run !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        icon={
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-info-soft text-info">
            <Mail className="size-5" />
          </span>
        }
        title={current.target ? `Email send · ${runTargetLabel(current)}` : "Email send"}
        description={`Started by ${current.actor} · ${formatDateTime(current.startedAt)}`}
        headerMeta={<EmailRunStatusBadge status={current.status} />}
      >
        <div className="flex flex-col gap-6">
          {failed && current.error ? (
            <p className="flex gap-2 rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
              <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
              {current.error}
            </p>
          ) : null}
          {preparing ? <PreparingCard processed={current.processed} total={current.total} /> : null}

          {/* Nothing to break down until the first emails are scheduled. */}
          {preparing && current.recipients === 0 ? null : (
            <RunBreakdown
              total={{ label: "Recipients", value: current.recipients }}
              aside={{ label: "Emails sent", value: current.emailsSent }}
              barLabel="How far the recipients got"
              parts={recipientParts(current)}
            />
          )}

          <section hidden={preparing && current.recipients === 0}>
            <SectionTitle>Responses and issues</SectionTitle>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <StatTile icon={ThumbsUp} tone="good" label="Interested" value={current.interested} hint="Clicked “I'm interested”" />
              <StatTile icon={ThumbsDown} tone="neutral" label="Not interested" value={current.notInterested} hint="Clicked “Not interested”" />
              <StatTile
                icon={current.issues ? AlertCircle : ShieldCheck}
                tone={current.issues ? "danger" : "good"}
                label="Issues"
                value={current.issues}
                hint={current.issues ? "Recipients whose email bounced or failed" : "Every email went out cleanly"}
              />
              <StatTile icon={Clock} tone="neutral" label="Still to send" value={current.pending} hint="Follow-ups and emails waiting to go out" />
            </dl>
          </section>

          {current.steps.length ? (
            <section>
              <SectionTitle>Each email</SectionTitle>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-surface-muted text-xs text-ink-muted">
                    <tr>
                      <th scope="col" className="px-3 py-2 text-left font-medium">Email</th>
                      {["Sent", "Delivered", "Opened", "Clicked", "Waiting"].map((label) => (
                        <th key={label} scope="col" className="px-3 py-2 text-right font-medium">
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {current.steps.map((step) => (
                      <tr key={step.stepIndex}>
                        <td className="max-w-44 truncate px-3 py-2.5 font-medium text-ink" title={step.label}>
                          {step.label}
                        </td>
                        {[step.sent, step.delivered, step.opened, step.clicked, step.pending].map((value, index) => (
                          <td key={index} className="px-3 py-2.5 text-right text-ink tabular-nums">
                            {formatNumber(value)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {current.steps.some((step) => step.stopped) ? (
                <p className="mt-2 text-xs text-ink-muted">
                  {formatNumber(current.steps.reduce((all, step) => all + step.stopped, 0))} follow-ups were stopped, for example after a reply.
                </p>
              ) : null}
            </section>
          ) : null}

          {current.issueRecipients.length ? (
            <section>
              <SectionTitle>Issues ({formatNumber(current.issues)})</SectionTitle>
              <ul className="divide-y divide-border rounded-xl border border-border">
                {current.issueRecipients.map((item) => (
                  <li key={`${item.profileId}-${item.step}`} className="flex items-start justify-between gap-3 px-3 py-2.5">
                    <div className="min-w-0">
                      <Link
                        href={`/campaigns/${campaignId}/profiles/${encodeURIComponent(item.profileId)}`}
                        className="block truncate text-sm font-medium text-ink hover:text-accent hover:underline"
                      >
                        {item.company}
                      </Link>
                      <p className="truncate text-xs text-ink-muted">
                        {item.email} · {item.step}
                      </p>
                      {item.error ? <p className="mt-0.5 line-clamp-2 text-xs text-danger">{item.error}</p> : null}
                    </div>
                    <Badge tone="danger">{ISSUE_LABEL[item.status] ?? item.status}</Badge>
                  </li>
                ))}
              </ul>
              {current.issues > current.issueRecipients.length ? (
                <p className="mt-2 text-xs text-ink-muted">Showing the latest {current.issueRecipients.length}.</p>
              ) : null}
            </section>
          ) : null}

          {current.total !== null && batchId ? (
            <section>
              <SectionTitle>Who it was for</SectionTitle>
              <DetailList>
                <DetailRow label={runTargetLabel(current)}>{formatNumber(current.total)} profiles</DetailRow>
                {preparing ? null : <DetailRow label="Emails scheduled">{formatNumber(counts.scheduled ?? current.recipients)}</DetailRow>}
                {skipped.map((item) => (
                  <DetailRow key={item.key} label={item.label}>
                    <span className="text-ink-muted">{formatNumber(item.value)} skipped</span>
                  </DetailRow>
                ))}
              </DetailList>
            </section>
          ) : null}

          <section>
            <SectionTitle>Timeline</SectionTitle>
            <RunTimeline
              startedAt={current.startedAt}
              durationMs={batchId ? durationMs : null}
              end={
                preparing
                  ? { dot: "bg-accent animate-pulse", label: "In progress", value: "Preparing emails…" }
                  : failed
                    ? { dot: "bg-danger", label: "Failed", value: formatDateTime(current.finishedAt) }
                    : batchId
                      ? { dot: "bg-strong", label: "Scheduled", value: formatDateTime(current.finishedAt) }
                      : { dot: "bg-strong", label: "Last activity", value: current.lastActivityAt ? formatDateTime(current.lastActivityAt) : "—" }
              }
            />
          </section>

          <section>
            <SectionTitle>Details</SectionTitle>
            <DetailList>
              <DetailRow label="Started by">{current.actor}</DetailRow>
              <DetailRow label="First email sent">{current.firstSentAt ? formatDateTime(current.firstSentAt) : "Not yet"}</DetailRow>
              <DetailRow label="Last activity">{current.lastActivityAt ? formatDateTime(current.lastActivityAt) : "—"}</DetailRow>
              {batchId ? (
                <div className="flex items-center justify-between gap-4 py-1.5">
                  <dt className="shrink-0 text-ink-muted">Send ID</dt>
                  <dd className="flex min-w-0 items-center gap-1">
                    <span className="truncate font-mono text-xs text-ink">{batchId}</span>
                    <CopyButton value={batchId} label="Copy send ID" />
                  </dd>
                </div>
              ) : null}
            </DetailList>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
