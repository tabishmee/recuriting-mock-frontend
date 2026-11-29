import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import type { EmailSummary } from "@/lib/data/email";
import { percentOf } from "@/lib/email/sequence";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatRelative } from "@/lib/utils/format";

type Stat = { label: string; value: ReactNode; hint: string; tone?: "strong" | "danger" | "muted" };

const VALUE_TONE = { strong: "text-strong", danger: "text-danger", muted: "text-ink-muted" };

function stats(summary: EmailSummary): Stat[] {
  const people = summary.recipients;
  const share = (count: number) => `${formatNumber(count)} of ${formatNumber(people)}`;
  const problems = summary.bounced + summary.failed;
  return [
    { label: "Recipients", value: formatNumber(people), hint: "In the sequence" },
    { label: "Emails sent", value: formatNumber(summary.emailsSent), hint: people ? `${(summary.emailsSent / people).toFixed(1)} per person` : "None yet" },
    { label: "Delivered", value: `${percentOf(summary.delivered, people)}%`, hint: share(summary.delivered) },
    { label: "Opened", value: `${percentOf(summary.opened, people)}%`, hint: share(summary.opened) },
    { label: "Clicked", value: `${percentOf(summary.clicked, people)}%`, hint: share(summary.clicked) },
    { label: "Interested", value: formatNumber(summary.interested), hint: `${percentOf(summary.interested, people)}% said yes`, tone: summary.interested ? "strong" : undefined },
    { label: "Not interested", value: formatNumber(summary.notInterested), hint: `${percentOf(summary.notInterested, people)}% said no` },
    {
      label: "Bounced/failed",
      value: formatNumber(problems),
      hint: summary.blocked ? `${formatNumber(summary.blocked)} blocked` : problems ? "Check the rows below" : "No problems",
      tone: problems ? "danger" : undefined,
    },
    {
      label: "Pending",
      value: formatNumber(summary.pending),
      hint: summary.paused && summary.pending ? "Paused" : summary.nextSendAt ? `Next send ${formatRelative(summary.nextSendAt)}` : "None waiting",
      tone: summary.pending ? undefined : "muted",
    },
  ];
}

/** One compact strip of campaign email totals; rates count people, not emails. */
export function EmailStats({ summary }: { summary: EmailSummary }) {
  return (
    <Card className="overflow-hidden">
      <dl className="grid grid-cols-3 gap-px bg-border xl:grid-cols-[repeat(8,minmax(0,1fr))_minmax(0,1.4fr)]">
        {stats(summary).map((stat) => (
          <div key={stat.label} className="min-w-0 bg-surface px-3.5 py-3">
            <dt className="truncate text-xs font-medium text-ink-muted">{stat.label}</dt>
            <dd className={cn("mt-0.5 text-xl font-semibold tracking-tight text-ink tabular-nums", stat.tone && VALUE_TONE[stat.tone])}>{stat.value}</dd>
            <dd className="truncate text-xs text-ink-muted" title={stat.hint}>
              {stat.hint}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
