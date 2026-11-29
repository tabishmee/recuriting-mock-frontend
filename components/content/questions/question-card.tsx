"use client";

import { ArrowDown, ArrowUp, GripVertical, Trash2 } from "lucide-react";
import { Reorder, useDragControls } from "motion/react";
import { Controller, useFormContext } from "react-hook-form";
import { TagInput } from "@/components/forms/tag-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ANSWER_TYPES } from "@/lib/schemas/content";
import type { Question, QuestionSetFormValues } from "@/lib/types";
import { toOptions } from "@/lib/utils/enum";
import { QuestionCondition } from "./question-condition";

type QuestionCardProps = {
  index: number;
  count: number;
  question: Question;
  earlier: Question[];
  onMove: (to: number) => void;
  onRemove: () => void;
};

const ANSWER_TYPE_OPTIONS = toOptions(ANSWER_TYPES);

/** One draggable question. Arrow buttons give keyboard users the same reordering. */
export function QuestionCard({ index, count, question, earlier, onMove, onRemove }: QuestionCardProps) {
  const controls = useDragControls();
  const { control, register, formState } = useFormContext<QuestionSetFormValues>();
  const errors = formState.errors.questions?.[index];
  const hasOptions = question.answerType === "single_choice" || question.answerType === "multi_choice";
  const name = `questions.${index}` as const;

  return (
    <Reorder.Item
      value={question.id}
      dragListener={false}
      dragControls={controls}
      className="list-none rounded-lg border border-border bg-surface p-3 shadow-card sm:p-4"
      whileDrag={{ scale: 1.01, boxShadow: "var(--shadow-pop)" }}
    >
      {/* Top row: handle, number and the controls; the question itself gets the full width below (works on phones). */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Drag to reorder question ${index + 1}`}
            onPointerDown={(event) => controls.start(event)}
            className="grid size-7 cursor-grab touch-none place-items-center rounded text-ink-subtle hover:bg-surface-sunken hover:text-ink active:cursor-grabbing"
          >
            <GripVertical aria-hidden className="size-4" />
          </button>
          <span className="text-xs font-semibold text-ink-muted tabular-nums">Q{index + 1}</span>
        </div>
        <div className="flex items-center gap-1 sm:gap-3">
          <div className="flex items-center gap-2">
            <Controller
              control={control}
              name={`${name}.required`}
              render={({ field }) => <Switch id={`${question.id}-required`} checked={field.value} onCheckedChange={field.onChange} />}
            />
            <Label htmlFor={`${question.id}-required`} className="text-xs font-normal text-ink-muted">
              Required
            </Label>
          </div>
          <span aria-hidden className="mx-1 h-5 w-px bg-border" />
          <div className="flex">
            <Button variant="ghost" size="icon-sm" aria-label="Move up" disabled={index === 0} onClick={() => onMove(index - 1)}>
              <ArrowUp />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Move down" disabled={index === count - 1} onClick={() => onMove(index + 1)}>
              <ArrowDown />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Remove question" disabled={count === 1} onClick={onRemove} className="hover:text-danger">
              <Trash2 />
            </Button>
          </div>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-[minmax(0,1fr)_12rem]">
          <div className="min-w-0">
            <Input aria-label={`Question ${index + 1}`} aria-invalid={errors?.prompt ? true : undefined} placeholder="Write the question" {...register(`${name}.prompt`)} />
            {errors?.prompt ? <p role="alert" className="mt-1 text-xs font-medium text-danger">{errors.prompt.message}</p> : null}
          </div>
          <Controller
            control={control}
            name={`${name}.answerType`}
            render={({ field }) => <Select aria-label="Answer type" value={field.value} onValueChange={field.onChange} options={ANSWER_TYPE_OPTIONS} />}
          />
        </div>
        {hasOptions ? (
          <div>
            <Controller
              control={control}
              name={`${name}.options`}
              render={({ field }) => (
                <TagInput aria-label="Answer options" aria-invalid={errors?.options ? true : undefined} placeholder="Add an option, press Enter" value={field.value} onChange={field.onChange} />
              )}
            />
            {errors?.options ? <p role="alert" className="mt-1 text-xs font-medium text-danger">{errors.options.message}</p> : null}
          </div>
        ) : null}
        <Controller
          control={control}
          name={`${name}.condition`}
          render={({ field }) => <QuestionCondition condition={field.value} earlier={earlier} onChange={field.onChange} error={errors?.condition?.message} />}
        />
      </div>
    </Reorder.Item>
  );
}
