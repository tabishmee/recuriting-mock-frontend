"use client";

import { AlertCircle, ChevronLeft, ChevronRight, ExternalLink, ListChecks, Mail, MousePointerClick, Send, Eye, Clock, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { KeyboardEvent, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { EmailRecipient } from "@/lib/data/email";
import { cn } from "@/lib/utils/cn";
import { formatDate, formatDateTime, formatNumber, formatRelative, formatShortDateTime } from "@/lib/utils/format";
import { EmailJourney } from "./email-flow";
import { EmailStatusBadge } from "./recipient-columns";

type Step = EmailRecipient["steps"][number];
type Answer = NonNullable<EmailRecipient["response"]>["answers"][number];

const answerText = (answer: Answer) =>
  Array.isArray(answer.value)
    ? answer.value.join(", ")
    : answer.answerType === "date" && typeof answer.value === "string"
      ? formatDate(answer.value)
      : String(answer.value);

function Section({ title, icon: Icon, aside, children }: { title: string; icon: LucideIcon; aside?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wide text-ink-subtle uppercase">
        <Icon aria-hidden className="size-3.5" />
        {title}
        <span aria-hidden className="h-px flex-1 bg-border" />
        {aside ? <span className="font-normal tracking-normal normal-case">{aside}</span> : null}
      </h3>
      {children}
    </section>
  );
}

function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="min-w-0 bg-surface px-3 py-2.5" title={hint}>
      <dt className="truncate text-xs text-ink-muted">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold text-ink tabular-nums">{value}</dd>
    </div>
  );
}

/** One moment in a step: "Sent Nov 28 · 14:36"; the count shows when it happened more than once. */
function Moment({ icon: Icon, label, at, times }: { icon: LucideIcon; label: string; at: string | null; times?: number }) {
  if (!at) return null;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-ink-muted" title={formatDateTime(at)}>
      <Icon aria-hidden className="size-3.5 shrink-0" />
      {label} <span className="text-ink tabular-nums">{formatShortDateTime(at)}</span>
      {times && times > 1 ? <span className="tabular-nums">×{times}</span> : null}
    </span>
  );
}

const DOT: Record<string, string> = {
  clicked: "bg-strong",
  opened: "bg-strong",
  delivered: "bg-accent",
  sent: "bg-accent",
  scheduled: "bg-border-strong",
  queued: "bg-border-strong",
  sending: "bg-accent",
  bounced: "bg-danger",
  failed: "bg-danger",
  blocked: "bg-danger",
  cancelled: "bg-border-strong",
};

function StepItem({ step, last }: { step: Step; last: boolean }) {
  return (
    <li className={cn("relative flex gap-3", !last && "pb-4")}>
      {!last ? <span aria-hidden className="absolute top-4 bottom-0 left-[5px] w-px bg-border" /> : null}
      <span aria-hidden className={cn("relative mt-1.5 size-[11px] shrink-0 rounded-full ring-4 ring-surface", DOT[step.status] ?? "bg-border-strong")} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-ink">
            <span className="text-ink-subtle tabular-nums">{step.stepIndex + 1}.</span> {step.label}
          </p>
          <EmailStatusBadge status={step.status} />
        </div>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
          {!step.sentAt ? <Moment icon={Clock} label="Scheduled" at={step.scheduledAt} /> : null}
          <Moment icon={Send} label="Sent" at={step.sentAt} />
          <Moment icon={Eye} label="Opened" at={step.openedAt} times={step.openCount} />
          <Moment icon={MousePointerClick} label="Clicked" at={step.clickedAt} times={step.clickCount} />
        </div>
        {step.error ? (
          <p className="mt-1 flex items-start gap-1.5 text-xs text-danger">
            <AlertCircle aria-hidden className="mt-px size-3.5 shrink-0" /> {step.error}
          </p>
        ) : null}
      </div>
    </li>
  );
}

type RecipientDialogProps = {
  campaignId: string;
  recipient: EmailRecipient | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  position: { index: number; total: number };
  onStep: (delta: number) => void;
};

/** Everything about one recipient: status, numbers, their "I'm interested" answers and each email's timeline. */
export function RecipientDialog({ campaignId, recipient, open, onOpenChange, position, onStep }: RecipientDialogProps) {
  if (!recipient) return null;
  const response = recipient.response;
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight" && position.index < position.total - 1) onStep(1);
    if (event.key === "ArrowLeft" && position.index > 0) onStep(-1);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl"
        title={recipient.company}
        description={[recipient.email, recipient.state].filter(Boolean).join(" · ")}
        onKeyDown={onKeyDown}
        footer={
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <Button asChild variant="ghost" size="sm">
              <Link href={`/campaigns/${campaignId}/profiles/${encodeURIComponent(recipient.profileId)}`}>
                <ExternalLink /> Open profile
              </Link>
            </Button>
            {position.total > 1 ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-ink-muted tabular-nums">
                  {position.index + 1} of {position.total}
                </span>
                <Button variant="secondary" size="icon-sm" aria-label="Previous recipient" disabled={position.index === 0} onClick={() => onStep(-1)}>
                  <ChevronLeft />
                </Button>
                <Button variant="secondary" size="icon-sm" aria-label="Next recipient" disabled={position.index >= position.total - 1} onClick={() => onStep(1)}>
                  <ChevronRight />
                </Button>
              </div>
            ) : null}
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          <EmailJourney recipient={recipient} />

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
            <Stat label="Emails sent" value={formatNumber(recipient.emailsSent)} />
            <Stat label="Opens" value={formatNumber(recipient.opens)} />
            <Stat label="Clicks" value={formatNumber(recipient.clicks)} />
            <Stat
              label={recipient.nextSendAt ? "Next email" : "Last opened"}
              value={formatRelative(recipient.nextSendAt ?? recipient.lastOpenedAt)}
              hint={formatDateTime(recipient.nextSendAt ?? recipient.lastOpenedAt)}
            />
          </dl>

          {response ? (
            <Section
              title={response.answer === "interested" ? "Answered “I'm interested”" : "Answered “Not interested”"}
              icon={ListChecks}
              aside={<span title={formatDateTime(response.at)}>{formatShortDateTime(response.at)}</span>}
            >
              {response.answers.length ? (
                <div className="rounded-lg border border-border">
                  {response.questionSetName ? (
                    <p className="border-b border-border bg-surface-muted px-3 py-2 text-xs font-medium text-ink-muted">{response.questionSetName}</p>
                  ) : null}
                  <ol className="divide-y divide-border">
                    {response.answers.map((answer, index) => (
                      <li key={answer.questionId} className="px-3 py-2.5">
                        <p className="text-xs text-ink-muted">
                          <span className="tabular-nums">{index + 1}.</span> {answer.prompt}
                        </p>
                        <p className="mt-0.5 text-sm font-medium break-words text-ink">{answerText(answer)}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : (
                <p className="text-sm text-ink-muted">No questions were asked. Follow-ups stopped after the answer.</p>
              )}
            </Section>
          ) : null}

          <Section title="Emails" icon={Mail} aside={`${recipient.steps.length} in the sequence`}>
            <ol>
              {recipient.steps.map((step, index) => (
                <StepItem key={step.stepIndex} step={step} last={index === recipient.steps.length - 1} />
              ))}
            </ol>
          </Section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
