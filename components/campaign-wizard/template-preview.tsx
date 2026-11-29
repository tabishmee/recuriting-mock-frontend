"use client";

import { CalendarClock, Calendar, CornerDownRight, Eye, ListChecks, Mail, PenLine } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DripTimeline, type TimelineStep } from "@/components/content/drip-timeline";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { ContentOptions } from "@/lib/data/content";
import { cn } from "@/lib/utils/cn";
import { renderMergeHtml, renderMergeText, SAMPLE_MERGE_VALUES } from "@/lib/utils/merge-fields";

type Template = ContentOptions["templates"][number];
type QuestionSet = ContentOptions["questionSets"][number];
type Question = QuestionSet["questions"][number];

function EditLink({ templateId, label = "Edit template" }: { templateId: string; label?: string }) {
  return (
    <Link
      href={`/content/templates?id=${templateId}`}
      className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-accent hover:underline"
    >
      <PenLine aria-hidden className="size-3.5" /> {label}
    </Link>
  );
}

function PanelHeader({ icon: Icon, title, hint, action }: { icon: typeof Mail; title: string; hint: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
      <div className="min-w-0">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <Icon aria-hidden className="size-4 text-ink-muted" /> {title}
        </h3>
        <p className="mt-0.5 text-xs text-ink-muted">{hint}</p>
      </div>
      {action}
    </div>
  );
}

/**
 * A template as the recipient sees it: sender, subject, body with sample values, the answer buttons and footer.
 * `tabs` (one per drip step) sit above the email when the sequence sends more than one.
 */
export function EmailTemplatePreview({ template, tabs }: { template: Template | undefined; tabs?: ReactNode }) {
  const sender = SAMPLE_MERGE_VALUES.sender_name!;
  return (
    <section aria-label="Email preview" className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card">
      <PanelHeader
        icon={Mail}
        title="Email preview"
        hint={template ? "Read only · highlighted text is filled in for each recipient" : "Read only"}
        action={template ? <EditLink templateId={template.id} /> : null}
      />
      <div className="flex-1 bg-surface-muted p-3 sm:p-6">
        {tabs ? <div className="mx-auto mb-4 flex max-w-2xl justify-center overflow-x-auto">{tabs}</div> : null}
        {template ? (
          <article className="mx-auto max-w-2xl rounded-lg border border-border bg-surface shadow-card">
            <header className="flex items-start gap-3 border-b border-border px-5 py-4">
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                PG
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-semibold text-ink">{sender}</span>
                  <span className="text-ink-muted"> · to {SAMPLE_MERGE_VALUES.poc_name}</span>
                </p>
                <p className="mt-1 text-base font-semibold break-words text-ink">{renderMergeText(template.subject)}</p>
              </div>
            </header>
            <div
              className="px-5 pt-4 text-sm leading-relaxed text-ink [&_li]:ml-5 [&_mark]:rounded-sm [&_mark]:bg-accent-soft/70 [&_mark]:px-0.5 [&_mark]:text-ink [&_ol]:mb-3 [&_ol]:list-decimal [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc"
              // Body HTML comes from our own template editor; inserted sample values are escaped.
              dangerouslySetInnerHTML={{ __html: renderMergeHtml(template.bodyHtml) }}
            />
            {template.includeResponseButtons ? (
              <div aria-label="Answer buttons in the email" className="flex flex-wrap gap-2 px-5 pt-1 pb-4">
                <span className="rounded-md bg-strong px-4 py-2 text-sm font-semibold text-primary-foreground">I&apos;m interested</span>
                <span className="rounded-md border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-ink">Not interested</span>
              </div>
            ) : (
              <div className="pb-2" />
            )}
            <footer className="border-t border-border px-5 py-3 text-center text-xs text-ink-subtle">
              You&apos;re receiving this because {SAMPLE_MERGE_VALUES.company_name} is in the ProfileGorilla network. <span className="underline">Unsubscribe</span>
            </footer>
          </article>
        ) : (
          <div className="mx-auto flex max-w-sm flex-col items-center gap-2 py-12 text-center">
            <span className="grid size-10 place-items-center rounded-full bg-surface text-ink-muted shadow-card">
              <Mail aria-hidden className="size-5" />
            </span>
            <p className="text-sm font-medium text-ink">No template chosen</p>
            <p className="text-xs text-ink-muted">Choose what to send above to see exactly what recipients get.</p>
          </div>
        )}
      </div>
    </section>
  );
}

const choicesOf = (question: Question) => (question.answerType === "yes_no" ? ["Yes", "No"] : question.options);

/** A disabled control that looks like the one on the recipient's answer page. */
function AnswerMock({ question }: { question: Question }) {
  if (question.answerType === "yes_no" || question.answerType === "single_choice" || question.answerType === "multi_choice") {
    const square = question.answerType === "multi_choice";
    return (
      <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
        {choicesOf(question).map((option) => (
          <li key={option} className="flex items-center gap-1.5 text-sm text-ink-muted">
            <span aria-hidden className={cn("size-3.5 shrink-0 border border-border-strong bg-surface", square ? "rounded-[3px]" : "rounded-full")} />
            {option}
          </li>
        ))}
      </ul>
    );
  }
  const placeholder = question.answerType === "number" ? "Number" : question.answerType === "date" ? "mm/dd/yyyy" : "Short answer";
  return (
    <div
      aria-hidden
      className={cn(
        "mt-1.5 flex h-8 items-center justify-between rounded-md border border-border bg-surface px-2.5 text-xs text-ink-subtle",
        question.answerType === "short_text" ? "w-full" : "w-40",
      )}
    >
      {placeholder}
      {question.answerType === "date" ? <Calendar className="size-3.5" /> : null}
    </div>
  );
}

/** The questions drawn as the form the recipient sees (read only). */
function QuestionsForm({ questions }: { questions: Question[] }) {
  const numberOf = new Map(questions.map((question, index) => [question.id, index + 1]));
  return (
    <ol className="-my-1 flex flex-col divide-y divide-border/70">
      {questions.map((question, index) => (
        <li key={question.id} className={cn("py-3", question.condition && "ml-3 border-l-2 border-border pl-4")}>
          {question.condition ? (
            <p className="mb-1 flex items-center gap-1 text-xs text-ink-muted">
              <CornerDownRight aria-hidden className="size-3" />
              Only if Q{numberOf.get(question.condition.questionId) ?? "?"} is “{question.condition.equals}”
            </p>
          ) : null}
          <p className="text-sm font-medium text-ink">
            <span className="text-ink-subtle tabular-nums">{index + 1}.</span> {question.prompt}
            {question.required ? <span className="text-danger" aria-label="required"> *</span> : null}
          </p>
          <AnswerMock question={question} />
        </li>
      ))}
    </ol>
  );
}

/** A short summary of the template's "I'm interested" questions; the full form opens in a modal. */
export function InterestedQuestionsCard({ template, questionSet }: { template: Template | undefined; questionSet: QuestionSet | undefined }) {
  const [open, setOpen] = useState(false);
  const questions = questionSet?.questions ?? [];
  const required = questions.filter((question) => question.required).length;
  const followUps = questions.filter((question) => question.condition).length;
  return (
    <section aria-label="Questions after I'm interested" className="overflow-hidden rounded-xl border border-border bg-surface shadow-card">
      <PanelHeader
        icon={ListChecks}
        title="After “I'm interested”"
        hint="Questions from the template · read only"
        action={template ? <EditLink templateId={template.id} label={questionSet ? "Change" : "Add"} /> : null}
      />
      <div className="px-4 py-3.5">
        {questionSet ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{questionSet.name}</p>
              <p className="text-xs text-ink-muted">
                {questions.length} {questions.length === 1 ? "question" : "questions"} · {required} required
                {followUps ? ` · ${followUps} follow-up` : ""}
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
              <Eye /> View questions
            </Button>
          </div>
        ) : (
          <p className="text-sm text-ink-muted">
            {template ? "No questions. Clicking “I'm interested” saves the answer right away." : "Choose what to send above to see its questions."}
          </p>
        )}
      </div>
      {questionSet ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-lg" title="After “I'm interested”" description={`${questionSet.name} · what the recipient answers before their reply is saved`}>
            <QuestionsForm questions={questions} />
          </DialogContent>
        </Dialog>
      ) : null}
    </section>
  );
}

const SHOWN_STEPS = 4;

/** The drip steps; it fills the column's height, and past four steps the full flow opens in a modal. */
export function SendingScheduleCard({ name, steps, className }: { name: string | null; steps: TimelineStep[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const days = steps.reduce((total, step) => total + step.delayDays, 0);
  const summary =
    steps.length === 1
      ? "1 email · no follow-ups"
      : `${steps.length} emails over ${days} ${days === 1 ? "day" : "days"} · stops when they answer`;
  const more = steps.length - SHOWN_STEPS;
  return (
    <section aria-label="Sending schedule" className={cn("flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card", className)}>
      <PanelHeader icon={CalendarClock} title="Sending schedule" hint={name ? summary : "Choose what to send above"} />
      {name ? (
        <div className="flex flex-1 flex-col justify-between gap-3 px-4 py-4">
          <DripTimeline steps={steps.slice(0, SHOWN_STEPS)} compact />
          {more > 0 ? (
            <Button variant="secondary" size="sm" className="self-start" onClick={() => setOpen(true)}>
              <Eye /> View all {steps.length} steps
            </Button>
          ) : null}
        </div>
      ) : null}
      {more > 0 ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-lg" title={name ?? "Sending schedule"} description={summary}>
            <DripTimeline steps={steps} />
          </DialogContent>
        </Dialog>
      ) : null}
    </section>
  );
}
