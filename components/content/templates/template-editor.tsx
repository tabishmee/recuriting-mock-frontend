"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ListChecks, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { campaignTypeOptions } from "@/config/campaign-types";
import { EmailPreview } from "@/components/content/email-preview";
import { MergeFieldChips } from "@/components/content/merge-field-chips";
import { RichTextEditor, type RichTextHandle } from "@/components/content/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { ViewOnlyBadge, ViewOnlyNote } from "@/components/feedback/no-access";
import { deleteEmailTemplateAction, saveEmailTemplateAction } from "@/lib/actions/content";
import { emailTemplateFormSchema } from "@/lib/schemas/content";
import type { EmailTemplateFormValues } from "@/lib/types";

export type QuestionSetOption = { id: string; name: string; questionCount: number };

type TemplateEditorProps = {
  templateId: string | null;
  defaultValues: EmailTemplateFormValues;
  /** Drip sequences that send this template; it can't be deleted while any do. */
  usedBy: string[];
  questionSets: QuestionSetOption[];
  /** View only (roles without content.manage). */
  readOnly?: boolean;
};

const NO_QUESTIONS = "none";

export function TemplateEditor({ templateId, defaultValues, usedBy, questionSets, readOnly = false }: TemplateEditorProps) {
  const router = useRouter();
  const form = useForm<EmailTemplateFormValues>({ resolver: zodResolver(emailTemplateFormSchema), defaultValues });
  const { errors, isSubmitting, isDirty } = form.formState;
  const [subject, bodyHtml, includeResponseButtons, interestedSetId] = useWatch({
    control: form.control,
    name: ["subject", "bodyHtml", "includeResponseButtons", "interestedQuestionSetId"],
  });
  const setOptions = [
    { value: NO_QUESTIONS, label: "No questions" },
    ...questionSets.map((set) => ({ value: set.id, label: set.name, description: `${set.questionCount} question${set.questionCount === 1 ? "" : "s"}` })),
  ];
  const setName = (id: string | null) => questionSets.find((set) => set.id === id)?.name ?? null;
  const [target, setTarget] = useState<"subject" | "body">("body");
  const [deleting, setDeleting] = useState<{ name: string; usedBy: string[] } | null>(null);
  const subjectRef = useRef<HTMLInputElement | null>(null);
  const bodyRef = useRef<RichTextHandle>(null);
  const { ref: registerSubjectRef, ...subjectField } = form.register("subject");

  const insertToken = (token: string) => {
    if (target === "body") {
      bodyRef.current?.insertText(token);
      return;
    }
    const input = subjectRef.current;
    const start = input?.selectionStart ?? subject.length;
    const end = input?.selectionEnd ?? subject.length;
    form.setValue("subject", `${subject.slice(0, start)}${token}${subject.slice(end)}`, { shouldDirty: true });
    requestAnimationFrame(() => input?.setSelectionRange(start + token.length, start + token.length));
  };

  const submit = form.handleSubmit(async (values) => {
    const result = await saveEmailTemplateAction(values, templateId ?? undefined);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`Saved “${result.data.name}”`);
    form.reset(values);
    if (!templateId) router.replace(`/content/templates?id=${result.data.id}`, { scroll: false });
  });

  const remove = async () => {
    if (!templateId) return;
    const result = await deleteEmailTemplateAction(templateId);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    // The API refuses while a sequence still uses it; show which ones.
    if (!result.data.deleted && result.data.usedBy.length) {
      setDeleting({ name: defaultValues.name, usedBy: result.data.usedBy });
      return;
    }
    setDeleting(null);
    toast.success(`Deleted “${defaultValues.name}”`);
    router.replace("/content/templates", { scroll: false });
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 2xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <Card>
        <form onSubmit={submit} noValidate>
          <CardHeader>
            <CardTitle>{readOnly ? defaultValues.name : templateId ? "Edit template" : "New template"}</CardTitle>
            {readOnly ? <ViewOnlyBadge /> : null}
          </CardHeader>
          <CardContent>
            <fieldset disabled={readOnly} className="flex min-w-0 flex-col gap-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field id="tpl-name" label="Template name" error={errors.name?.message}>
                  {(aria) => <Input {...aria} {...form.register("name")} />}
                </Field>
                <Field id="tpl-type" label="Campaign type" error={errors.campaignType?.message}>
                  {(aria) => (
                    <Controller
                      control={form.control}
                      name="campaignType"
                      render={({ field }) => (
                        <Select {...aria} value={field.value} onValueChange={field.onChange} options={campaignTypeOptions} />
                      )}
                    />
                  )}
                </Field>
              </div>
              <Field id="tpl-subject" label="Subject" error={errors.subject?.message}>
                {(aria) => (
                  <Input
                    {...aria}
                    {...subjectField}
                    ref={(element) => {
                      registerSubjectRef(element);
                      subjectRef.current = element;
                    }}
                    onFocus={() => setTarget("subject")}
                  />
                )}
              </Field>
              {readOnly ? null : <MergeFieldChips target={target === "body" ? "body" : "subject line"} onInsert={insertToken} />}
              <Field id="tpl-body" label="Body" error={errors.bodyHtml?.message}>
                {(aria) => (
                  <Controller
                    control={form.control}
                    name="bodyHtml"
                    render={({ field }) => (
                      <RichTextEditor
                        ref={bodyRef}
                        aria-label="Email body"
                        aria-describedby={aria["aria-describedby"]}
                        invalid={Boolean(aria["aria-invalid"])}
                        value={field.value}
                        onChange={field.onChange}
                        onFocus={() => setTarget("body")}
                        readOnly={readOnly}
                      />
                    )}
                  />
                )}
              </Field>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-2.5">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">Add Interested / Not interested buttons</span>
                  <span className="block text-xs text-ink-muted">Two buttons under the body record the answer in one click.</span>
                </span>
                <Controller
                  control={form.control}
                  name="includeResponseButtons"
                  render={({ field }) => (
                    <Switch aria-label="Add Interested / Not interested buttons" checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </label>
              <div className="rounded-lg border border-border px-3 pt-2.5 pb-3">
                <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
                  <ListChecks aria-hidden className="size-4 text-ink-muted" /> Questions after “I&apos;m interested”
                </p>
                <p className="mb-3 text-xs text-ink-muted">
                  Asked on the answer page before the answer is saved. Answers appear in the campaign&apos;s Email tab.
                </p>
                <Field id="tpl-interested-questions" label="Question set">
                  {(aria) => (
                    <Controller
                      control={form.control}
                      name="interestedQuestionSetId"
                      render={({ field }) => (
                        <Select
                          {...aria}
                          className="md:max-w-sm"
                          value={field.value ?? NO_QUESTIONS}
                          onValueChange={(value) => field.onChange(value === NO_QUESTIONS ? null : value)}
                          options={setOptions}
                        />
                      )}
                    />
                  )}
                </Field>
              </div>
            </fieldset>
          </CardContent>
          {readOnly ? (
            <CardFooter className="justify-start">
              <ViewOnlyNote>View only. Admins edit email templates.</ViewOnlyNote>
            </CardFooter>
          ) : (
            <CardFooter className={templateId ? "justify-between" : undefined}>
              {templateId ? (
                <Button variant="ghost" className="hover:text-danger" onClick={() => setDeleting({ name: defaultValues.name, usedBy })}>
                  <Trash2 /> Delete
                </Button>
              ) : null}
              <Button type="submit" variant="primary" loading={isSubmitting} disabled={templateId !== null && !isDirty}>
                <Save /> Save template
              </Button>
            </CardFooter>
          )}
        </form>
      </Card>
      <section aria-label="Preview" className="2xl:sticky 2xl:top-4">
        <h2 className="mb-2 text-sm font-semibold text-ink">Preview with sample values</h2>
        <EmailPreview
          subject={subject}
          bodyHtml={bodyHtml}
          includeResponseButtons={includeResponseButtons}
          interestedQuestions={setName(interestedSetId)}
        />
      </section>
      <ConfirmDeleteDialog
        item={deleting}
        blocked={Boolean(deleting?.usedBy.length)}
        title={({ name, usedBy: users }) => (users.length ? `Can't delete “${name}” yet` : `Delete “${name}”?`)}
        confirmLabel="Delete template"
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
      >
        {(item) =>
          item.usedBy.length ? (
            <p>
              {item.usedBy.length === 1 ? "The drip sequence" : "These drip sequences"}{" "}
              <span className="font-medium text-ink">{item.usedBy.join(", ")}</span> still send this template. Choose another
              template in {item.usedBy.length === 1 ? "it" : "them"} first.
            </p>
          ) : (
            <p>Campaigns that use it directly will have no email until you pick another template.</p>
          )
        }
      </ConfirmDeleteDialog>
    </div>
  );
}
