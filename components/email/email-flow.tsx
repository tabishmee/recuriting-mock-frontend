"use client";

import { AlertCircle, Clock, Eye, MessageSquare, Send, ThumbsDown, ThumbsUp, type LucideIcon } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import type { EmailRecipient } from "@/lib/data/email";
import { cn } from "@/lib/utils/cn";
import { formatShortDateTime } from "@/lib/utils/format";

type Tone = "done" | "good" | "muted" | "problem" | "waiting";

const TONES: Record<Tone, string> = {
  done: "border-transparent bg-accent-soft text-accent",
  good: "border-transparent bg-strong-soft text-strong",
  muted: "border-transparent bg-surface-sunken text-ink-muted",
  problem: "border-transparent bg-danger-soft text-danger",
  waiting: "border-dashed border-border-strong bg-surface text-ink-subtle",
};

type Stage = { key: string; icon: LucideIcon; tone: Tone; title: string; note: string | null; time: string | null; label: string };

const stage = (key: string, icon: LucideIcon, tone: Tone, title: string, note: string | null = null, when: string | null = null): Stage => {
  const time = when ? formatShortDateTime(when) : null;
  const sub = [note, time].filter(Boolean).join(" · ");
  return { key, icon, tone, title, note, time, label: sub ? `${title} · ${sub}` : title };
};

const PROBLEMS = new Set(["bounced", "failed", "blocked"]);

/** Sent → Opened → Answer, worked out from one recipient's row. */
export function flowStages(recipient: EmailRecipient): Stage[] {
  const emails = `${recipient.emailsSent} ${recipient.emailsSent === 1 ? "email" : "emails"}`;
  const sent = PROBLEMS.has(recipient.status)
    ? stage("sent", AlertCircle, "problem", "Not delivered", recipient.status)
    : recipient.emailsSent > 0
      ? stage("sent", Send, "done", "Sent", emails, recipient.firstSentAt)
      : recipient.nextSendAt
        ? stage("sent", Clock, "waiting", "Scheduled", null, recipient.nextSendAt)
        : stage("sent", Send, "waiting", "Not sent");
  const opened =
    recipient.opens > 0
      ? stage("opened", Eye, "done", "Opened", recipient.opens > 1 ? `${recipient.opens} times` : null, recipient.lastOpenedAt)
      : stage("opened", Eye, "waiting", "Not opened");
  const response = recipient.response;
  const answers = response?.answers.length ?? 0;
  const answered = !response
    ? stage("answer", MessageSquare, "waiting", "No answer")
    : response.answer === "interested"
      ? stage("answer", ThumbsUp, "good", "Interested", answers ? `${answers} ${answers === 1 ? "answer" : "answers"}` : null, response.at)
      : stage("answer", ThumbsDown, "muted", "Not interested", null, response.at);
  return [sent, opened, answered];
}

/** The same flow, larger, with each step's name and time: the top of the recipient modal. */
export function EmailJourney({ recipient }: { recipient: EmailRecipient }) {
  const stages = flowStages(recipient);
  return (
    <ol aria-label="Email progress" className="grid grid-cols-3">
      {stages.map((item, index) => (
        <li key={item.key} className="relative flex flex-col items-center px-1 text-center">
          {index > 0 ? (
            <span
              aria-hidden
              className={cn("absolute top-[18px] right-1/2 h-px w-full", item.tone !== "waiting" ? "bg-accent/50" : "bg-border-strong")}
            />
          ) : null}
          <span className={cn("relative grid size-9 place-items-center rounded-full border", TONES[item.tone])}>
            <item.icon aria-hidden className="size-4" />
          </span>
          <span className={cn("mt-2 text-sm font-medium", item.tone === "waiting" ? "text-ink-subtle" : item.tone === "problem" ? "text-danger" : "text-ink")}>
            {item.title}
          </span>
          {item.note ? <span className="text-xs text-ink-muted tabular-nums">{item.note}</span> : null}
          {item.time ? <span className="text-xs whitespace-nowrap text-ink-subtle tabular-nums">{item.time}</span> : null}
        </li>
      ))}
    </ol>
  );
}

/** The quick view in the recipients table: three icons joined by a line that fills as they're reached. */
export function EmailFlow({ recipient }: { recipient: EmailRecipient }) {
  const stages = flowStages(recipient);
  return (
    <ol aria-label="Email progress" className="flex items-center">
      {stages.map((item, index) => (
        <li key={item.key} className="flex items-center">
          {index > 0 ? <span aria-hidden className={cn("h-px w-4", item.tone !== "waiting" ? "bg-accent/50" : "bg-border-strong")} /> : null}
          <Tooltip content={item.label}>
            <span tabIndex={0} aria-label={item.label} className={cn("grid size-7 place-items-center rounded-full border transition-colors", TONES[item.tone])}>
              <item.icon aria-hidden className="size-3.5" />
            </span>
          </Tooltip>
        </li>
      ))}
    </ol>
  );
}
