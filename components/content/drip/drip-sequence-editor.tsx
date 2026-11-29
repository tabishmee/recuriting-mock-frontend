"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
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
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { ViewOnlyBadge, ViewOnlyNote } from "@/components/feedback/no-access";
import { deleteDripSequenceAction, saveDripSequenceAction } from "@/lib/actions/content";
import { cumulativeDays } from "@/lib/email/sequence";
import { dripSequenceFormSchema } from "@/lib/schemas/content";
import type { DripSequenceFormValues } from "@/lib/types";
import { shortId } from "@/lib/utils/id";

type DripSequenceEditorProps = {
  sequenceId: string | null;
  defaultValues: DripSequenceFormValues;
  templates: { id: string; name: string }[];
  /** View only (roles without content.manage). */
  readOnly?: boolean;
};

export function DripSequenceEditor({ sequenceId, defaultValues, templates, readOnly = false }: DripSequenceEditorProps) {
  const router = useRouter();
  const form = useForm<DripSequenceFormValues>({ resolver: zodResolver(dripSequenceFormSchema), defaultValues });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "steps" });
  const steps = useWatch({ control: form.control, name: "steps" });
  const { errors, isSubmitting, isDirty } = form.formState;
  const templateName = new Map(templates.map((template) => [template.id, template.name]));
  const days = cumulativeDays(steps);
  const [deleting, setDeleting] = useState<{ name: string } | null>(null);

  const deleteSequence = async () => {
    if (!sequenceId) return;
    const result = await deleteDripSequenceAction(sequenceId);
    setDeleting(null);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`Deleted “${defaultValues.name}”`);
    router.replace("/content/drip-timing", { scroll: false });
  };

  const addStep = () =>
    append({
      id: shortId("step"),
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
            <CardTitle>{readOnly ? defaultValues.name : sequenceId ? "Edit drip sequence" : "New drip sequence"}</CardTitle>
            {readOnly ? <ViewOnlyBadge /> : null}
          </CardHeader>
          <CardContent>
            <fieldset disabled={readOnly} className="flex min-w-0 flex-col gap-5">
              <Field id="drip-name" label="Name" error={errors.name?.message}>
                {(aria) => <Input {...aria} {...form.register("name")} />}
              </Field>
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-[minmax(0,1fr)_6rem_3.5rem_minmax(0,1fr)_2rem] gap-2 px-1 text-xs font-medium text-ink-muted">
                  <span>Step</span>
                  <span>Wait (days)</span>
                  <span>Sends</span>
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
                        className="grid grid-cols-[minmax(0,1fr)_6rem_3.5rem_minmax(0,1fr)_2rem] items-start gap-2"
                      >
                        <Input aria-label={`Step ${index + 1} name`} aria-invalid={stepErrors?.label ? true : undefined} {...form.register(`steps.${index}.label`)} />
                        <Input
                          type="number"
                          min={0}
                          aria-label={`Days to wait before step ${index + 1}`}
                          aria-invalid={stepErrors?.delayDays ? true : undefined}
                          {...form.register(`steps.${index}.delayDays`, { valueAsNumber: true })}
                        />
                        <span className="flex h-9 items-center text-sm font-medium text-ink tabular-nums" title="Days from the first email">
                          Day {days[index] ?? 0}
                        </span>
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
                          <p role="alert" className="col-span-5 text-xs font-medium text-danger">
                            {stepErrors.label?.message ?? stepErrors.delayDays?.message ?? stepErrors.templateId?.message}
                          </p>
                        ) : null}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {errors.steps?.root?.message ? <p role="alert" className="text-xs font-medium text-danger">{errors.steps.root.message}</p> : null}
                {readOnly ? null : (
                  <Button variant="secondary" size="sm" className="self-start" onClick={addStep} disabled={fields.length >= 8}>
                    <Plus /> Add follow-up
                  </Button>
                )}
              </div>
            </fieldset>
          </CardContent>
          {readOnly ? (
            <CardFooter className="justify-start">
              <ViewOnlyNote>View only. Admins edit drip sequences.</ViewOnlyNote>
            </CardFooter>
          ) : (
            <CardFooter className={sequenceId ? "justify-between" : undefined}>
              {sequenceId ? (
                <Button variant="ghost" className="hover:text-danger" onClick={() => setDeleting({ name: defaultValues.name })}>
                  <Trash2 /> Delete
                </Button>
              ) : null}
              <Button type="submit" variant="primary" loading={isSubmitting} disabled={sequenceId !== null && !isDirty}>
                <Save /> Save sequence
              </Button>
            </CardFooter>
          )}
        </form>
      </Card>
      <Card className="p-5 xl:sticky xl:top-4">
        <h2 className="mb-4 text-sm font-semibold text-ink">Timeline</h2>
        <DripTimeline steps={steps.map((step) => ({ ...step, detail: templateName.get(step.templateId) }))} />
      </Card>
      <ConfirmDeleteDialog
        item={deleting}
        title={({ name }) => `Delete “${name}”?`}
        confirmLabel="Delete sequence"
        onCancel={() => setDeleting(null)}
        onConfirm={deleteSequence}
      >
        {() => <p>Campaigns that use it will send only their own template, with no follow-ups.</p>}
      </ConfirmDeleteDialog>
    </div>
  );
}
