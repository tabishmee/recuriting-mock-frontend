"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { DripTimeline } from "@/components/content/drip-timeline";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { saveDripSequenceAction } from "@/lib/actions/content";
import { dripSequenceFormSchema } from "@/lib/schemas/content";
import type { DripSequenceFormValues } from "@/lib/types";

type DripSequenceEditorProps = {
  sequenceId: string | null;
  defaultValues: DripSequenceFormValues;
  templates: { id: string; name: string }[];
};

export function DripSequenceEditor({ sequenceId, defaultValues, templates }: DripSequenceEditorProps) {
  const router = useRouter();
  const form = useForm<DripSequenceFormValues>({ resolver: zodResolver(dripSequenceFormSchema), defaultValues });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "steps" });
  const steps = useWatch({ control: form.control, name: "steps" });
  const { errors, isSubmitting, isDirty } = form.formState;
  const templateName = new Map(templates.map((template) => [template.id, template.name]));

  const addStep = () =>
    append({
      id: `step-${crypto.randomUUID().slice(0, 8)}`,
      label: `Follow-up ${fields.length}`,
      delayDays: 3,
      templateId: steps.at(-1)?.templateId ?? templates[0]?.id ?? "",
    });

  const submit = form.handleSubmit(async (values) => {
    const result = await saveDripSequenceAction(values, sequenceId ?? undefined);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`Saved “${result.data.name}”`);
    form.reset(values);
    if (!sequenceId) router.replace(`/content/drip-timing?id=${result.data.id}`, { scroll: false });
  });

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <Card>
        <form onSubmit={submit} noValidate>
          <CardHeader>
            <CardTitle>{sequenceId ? "Edit drip sequence" : "New drip sequence"}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <Field id="drip-name" label="Name" error={errors.name?.message}>
              {(aria) => <Input {...aria} {...form.register("name")} />}
            </Field>
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-[minmax(0,1fr)_7rem_minmax(0,1fr)_2rem] gap-2 px-1 text-xs font-medium text-ink-muted">
                <span>Step</span>
                <span>Wait (days)</span>
                <span>Template</span>
                <span className="sr-only">Actions</span>
              </div>
              <AnimatePresence initial={false}>
                {fields.map((field, index) => {
                  const stepErrors = errors.steps?.[index];
                  return (
                    <motion.div
                      key={field.id}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="grid grid-cols-[minmax(0,1fr)_7rem_minmax(0,1fr)_2rem] items-start gap-2"
                    >
                      <Input aria-label={`Step ${index + 1} name`} aria-invalid={stepErrors?.label ? true : undefined} {...form.register(`steps.${index}.label`)} />
                      <Input
                        type="number"
                        min={0}
                        aria-label={`Days to wait before step ${index + 1}`}
                        aria-invalid={stepErrors?.delayDays ? true : undefined}
                        {...form.register(`steps.${index}.delayDays`, { valueAsNumber: true })}
                      />
                      <Controller
                        control={form.control}
                        name={`steps.${index}.templateId`}
                        render={({ field: select }) => (
                          <Select
                            aria-label={`Template for step ${index + 1}`}
                            value={select.value}
                            onValueChange={select.onChange}
                            options={templates.map((template) => ({ value: template.id, label: template.name }))}
                          />
                        )}
                      />
                      <Button variant="ghost" size="icon-sm" aria-label={`Remove step ${index + 1}`} disabled={fields.length === 1} onClick={() => remove(index)} className="mt-0.5 hover:text-danger">
                        <Trash2 />
                      </Button>
                      {stepErrors ? (
                        <p role="alert" className="col-span-4 text-xs font-medium text-danger">
                          {stepErrors.label?.message ?? stepErrors.delayDays?.message ?? stepErrors.templateId?.message}
                        </p>
                      ) : null}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {errors.steps?.root?.message ? <p role="alert" className="text-xs font-medium text-danger">{errors.steps.root.message}</p> : null}
              <Button variant="secondary" size="sm" className="self-start" onClick={addStep} disabled={fields.length >= 8}>
                <Plus /> Add follow-up
              </Button>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" variant="primary" disabled={isSubmitting || (sequenceId !== null && !isDirty)}>
              <Save /> Save sequence
            </Button>
          </CardFooter>
        </form>
      </Card>
      <Card className="p-5 xl:sticky xl:top-4">
        <h2 className="mb-4 text-sm font-semibold text-ink">Timeline</h2>
        <DripTimeline steps={steps.map((step) => ({ ...step, detail: templateName.get(step.templateId) }))} />
      </Card>
    </div>
  );
}
