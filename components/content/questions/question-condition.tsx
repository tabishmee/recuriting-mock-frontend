"use client";

import { CornerDownRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { Question } from "@/lib/types";

type QuestionConditionProps = {
  condition: Question["condition"];
  /** Only earlier questions can control whether this one shows. */
  earlier: Question[];
  onChange: (next: Question["condition"]) => void;
  error?: string;
};

function answersFor(question: Question | undefined): string[] | null {
  if (!question) return null;
  if (question.answerType === "yes_no") return ["Yes", "No"];
  if (question.answerType === "single_choice" || question.answerType === "multi_choice") return question.options;
  return null;
}

/** "Show only if <question> is <answer>" editor. */
export function QuestionCondition({ condition, earlier, onChange, error }: QuestionConditionProps) {
  if (!condition) {
    return (
      <Button
        variant="link"
        size="sm"
        disabled={earlier.length === 0}
        onClick={() => onChange({ questionId: earlier.at(-1)?.id ?? "", equals: "" })}
      >
        <CornerDownRight /> Show only if…
      </Button>
    );
  }

  const source = earlier.find((question) => question.id === condition.questionId);
  const answers = answersFor(source);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-surface-muted p-2 text-sm">
        <CornerDownRight aria-hidden className="size-4 text-ink-muted" />
        <span className="text-ink-muted">Show only if</span>
        <Select
          aria-label="Question that controls this one"
          className="w-56"
          value={condition.questionId}
          onValueChange={(questionId) => onChange({ questionId, equals: "" })}
          options={earlier.map((question, index) => ({
            value: question.id,
            label: `Q${index + 1}. ${question.prompt || "Untitled question"}`,
          }))}
        />
        <span className="text-ink-muted">is</span>
        {answers ? (
          <Select
            aria-label="Answer that shows this question"
            className="w-40"
            placeholder="Answer"
            value={condition.equals}
            onValueChange={(equals) => onChange({ ...condition, equals })}
            options={answers.map((answer) => ({ value: answer, label: answer }))}
          />
        ) : (
          <Input
            aria-label="Answer that shows this question"
            className="w-40"
            value={condition.equals}
            onChange={(event) => onChange({ ...condition, equals: event.target.value })}
          />
        )}
        <Button variant="ghost" size="icon-sm" aria-label="Remove condition" onClick={() => onChange(null)}>
          <X />
        </Button>
      </div>
      {error ? <p role="alert" className="mt-1 text-xs font-medium text-danger">{error}</p> : null}
    </div>
  );
}
