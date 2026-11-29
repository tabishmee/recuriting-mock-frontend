"use client";

import { Maximize2, MessageSquareText } from "lucide-react";
import Link from "next/link";
import { columnHelper } from "@/components/data-table/features";
import { Badge } from "@/components/ui/badge";
import type { EmailRecipient } from "@/lib/data/email";
import { formatDateTime, formatRelative } from "@/lib/utils/format";
import { EmailFlow } from "./email-flow";
import { emailStatusLabel, emailStatusTone } from "./email-status";

const column = columnHelper<EmailRecipient>();
const dash = <span className="text-ink-subtle">—</span>;

/** The latest thing that happened: an answer, an open, or the first send. */
const lastActivity = (recipient: EmailRecipient) =>
  [recipient.response?.at ?? null, recipient.lastOpenedAt, recipient.firstSentAt]
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1) ?? null;

export function EmailStatusBadge({ status }: { status: string }) {
  return <Badge tone={emailStatusTone(status)}>{emailStatusLabel(status)}</Badge>;
}

export function ResponseBadge({ response }: { response: EmailRecipient["response"] }) {
  if (!response) return dash;
  const answers = response.answers.length;
  return (
    <span className="inline-flex items-center gap-1.5">
      {response.answer === "interested" ? <Badge tone="strong">Interested</Badge> : <Badge tone="neutral">Not interested</Badge>}
      {answers ? (
        <span className="inline-flex items-center gap-0.5 text-xs text-ink-muted tabular-nums" title={`${answers} question${answers === 1 ? "" : "s"} answered; open the row to read them`}>
          <MessageSquareText aria-hidden className="size-3.5" />
          {answers}
          <span className="sr-only"> answers</span>
        </span>
      ) : null}
    </span>
  );
}

/** Columns for one campaign's recipients; company links stay inside the campaign. */
export function createRecipientColumns(campaignId: string, onView: (recipient: EmailRecipient) => void) {
  return column.columns([
    column.accessor("company", {
      header: "Company",
      enableSorting: false,
      enableHiding: false,
      meta: { label: "Company", cellClassName: "max-w-72" },
      cell: ({ row }) => (
        <span className="flex min-w-0 items-baseline gap-1.5">
          <Link
            href={`/campaigns/${campaignId}/profiles/${encodeURIComponent(row.original.profileId)}`}
            className="truncate font-medium text-ink hover:text-accent hover:underline"
          >
            {row.original.company}
          </Link>
          {row.original.state ? <span className="shrink-0 text-xs text-ink-muted">{row.original.state}</span> : null}
        </span>
      ),
    }),
    column.accessor("email", {
      header: "Email",
      enableSorting: false,
      meta: { label: "Email", cellClassName: "max-w-56" },
      cell: ({ getValue }) => <span className="block truncate text-ink-muted">{getValue()}</span>,
    }),
    column.display({
      id: "progress",
      header: "Progress",
      meta: { label: "Progress" },
      cell: ({ row }) => <EmailFlow recipient={row.original} />,
    }),
    column.display({
      id: "activity",
      header: "Last activity",
      meta: { label: "Last activity" },
      cell: ({ row }) => {
        const value = lastActivity(row.original);
        // Relative times drift by a second between the server and the browser; that's expected.
        return value ? (
          <span className="text-ink-muted" title={formatDateTime(value)} suppressHydrationWarning>
            {formatRelative(value)}
          </span>
        ) : (
          dash
        );
      },
    }),
    column.accessor("nextSendAt", {
      header: "Next email",
      enableSorting: false,
      meta: { label: "Next email" },
      cell: ({ getValue }) => {
        const value = getValue();
        if (!value) return dash;
        // Past its time but not sent yet: the worker picks it up within a minute.
        const due = new Date(value).getTime() <= Date.now();
        return (
          <span className="text-ink-muted" title={formatDateTime(value)} suppressHydrationWarning>
            {due ? "Any moment" : formatRelative(value)}
          </span>
        );
      },
    }),
    // The whole row opens the details; this icon is the visible, keyboard-reachable way to do it.
    column.display({
      id: "view",
      enableHiding: false,
      meta: { headClassName: "w-12", cellClassName: "w-12 text-right" },
      header: () => <span className="sr-only">Details</span>,
      cell: ({ row }) => (
        <button
          type="button"
          onClick={() => onView(row.original)}
          aria-label={`View email details for ${row.original.company}`}
          title="View details"
          className="grid size-7 place-items-center rounded-md text-ink-subtle opacity-60 transition-[opacity,background-color,color] duration-150 group-hover/row:bg-surface group-hover/row:text-accent group-hover/row:opacity-100 hover:bg-accent-soft focus-visible:opacity-100"
        >
          <Maximize2 aria-hidden className="size-3.5" />
        </button>
      ),
    }),
  ]);
}
