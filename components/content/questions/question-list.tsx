import { CornerDownRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ANSWER_TYPES } from "@/lib/schemas/content";
import type { Question } from "@/lib/types";

/** Read-only, numbered list of questions with their rules. */
export function QuestionList({ questions }: { questions: Question[] }) {
  const numberOf = new Map(questions.map((question, index) => [question.id, index + 1]));
  return (
    <ol className="flex flex-col gap-3">
      {questions.map((question, index) => (
        <li key={question.id} className="flex gap-3">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-sunken text-xs font-semibold text-ink-muted tabular-nums">
            {index + 1}
          </span>
          <div className="min-w-0">
            <p className="text-sm text-ink">
              {question.prompt}
              {question.required ? <span className="ml-1 text-danger" aria-label="required">*</span> : null}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge tone="outline">{ANSWER_TYPES[question.answerType]}</Badge>
              {question.options.map((option) => (
                <Badge key={option} tone="neutral">
                  {option}
                </Badge>
              ))}
            </div>
            {question.condition ? (
              <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
                <CornerDownRight aria-hidden className="size-3" />
                Shown only if Q{numberOf.get(question.condition.questionId) ?? "?"} is “{question.condition.equals}”
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
