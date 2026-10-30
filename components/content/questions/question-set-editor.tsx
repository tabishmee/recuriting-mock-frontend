"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save } from "lucide-react";
import { Reorder } from "motion/react";
import { useRouter } from "next/navigation";
import { FormProvider, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { saveQuestionSetAction } from "@/lib/actions/content";
import { questionSetFormSchema } from "@/lib/schemas/content";
import type { Question, QuestionSetFormValues } from "@/lib/types";
import { findMove } from "@/lib/utils/array";
import { QuestionCard } from "./question-card";

const newQuestion = (): Question => ({
  id: `q-${crypto.randomUUID().slice(0, 8)}`,
  prompt: "",
  answerType: "yes_no",
  options: [],
  required: true,
  condition: null,
});

type QuestionSetEditorProps = { setId: string | null; defaultValues: QuestionSetFormValues };

export function QuestionSetEditor({ setId, defaultValues }: QuestionSetEditorProps) {
  const router = useRouter();
  const form = useForm<QuestionSetFormValues>({ resolver: zodResolver(questionSetFormSchema), defaultValues });
  const { fields, append, remove, move } = useFieldArray({ control: form.control, name: "questions" });
  const questions = useWatch({ control: form.control, name: "questions" });
  const { errors, isSubmitting, isDirty } = form.formState;
  const ids = questions.map((question) => question.id);

  const reorder = (nextIds: string[]) => {
    const change = findMove(ids, nextIds);
    if (change) move(change.from, change.to);
  };

  const submit = form.handleSubmit(async (values) => {
    const result = await saveQuestionSetAction(values, setId ?? undefined);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`Saved “${result.data.name}”`);
    form.reset(values);
    if (!setId) router.replace(`/content/questions?id=${result.data.id}`, { scroll: false });
  });

  return (
    <FormProvider {...form}>
      <Card>
        <form onSubmit={submit} noValidate>
          <CardHeader>
            <CardTitle>{setId ? "Edit question set" : "New question set"}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Field id="qs-name" label="Name" error={errors.name?.message}>
                {(aria) => <Input {...aria} {...form.register("name")} />}
              </Field>
              <Field id="qs-description" label="Description" optional error={errors.description?.message}>
                {(aria) => <Input {...aria} {...form.register("description")} />}
              </Field>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-ink">
                Questions <span className="font-normal text-ink-muted">· drag the handle or use the arrows to reorder</span>
              </p>
              <Reorder.Group axis="y" values={ids} onReorder={reorder} className="flex flex-col gap-3">
                {fields.map((field, index) => (
                  <QuestionCard
                    key={field.id}
                    index={index}
                    count={fields.length}
                    question={questions[index]}
                    earlier={questions.slice(0, index)}
                    onMove={(to) => move(index, to)}
                    onRemove={() => remove(index)}
                  />
                ))}
              </Reorder.Group>
              {errors.questions?.root?.message ? (
                <p role="alert" className="mt-2 text-xs font-medium text-danger">{errors.questions.root.message}</p>
              ) : null}
              <Button variant="secondary" size="sm" className="mt-3" onClick={() => append(newQuestion())}>
                <Plus /> Add question
              </Button>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" variant="primary" disabled={isSubmitting || (setId !== null && !isDirty)}>
              <Save /> Save question set
            </Button>
          </CardFooter>
        </form>
      </Card>
    </FormProvider>
  );
}
