"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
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
import { saveEmailTemplateAction } from "@/lib/actions/content";
import { emailTemplateFormSchema } from "@/lib/schemas/content";
import type { EmailTemplateFormValues } from "@/lib/types";

type TemplateEditorProps = { templateId: string | null; defaultValues: EmailTemplateFormValues };

export function TemplateEditor({ templateId, defaultValues }: TemplateEditorProps) {
  const router = useRouter();
  const form = useForm<EmailTemplateFormValues>({ resolver: zodResolver(emailTemplateFormSchema), defaultValues });
  const { errors, isSubmitting, isDirty } = form.formState;
  const [subject, bodyHtml] = useWatch({ control: form.control, name: ["subject", "bodyHtml"] });
  const [target, setTarget] = useState<"subject" | "body">("body");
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

  return (
    <div className="grid grid-cols-1 items-start gap-6 2xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <Card>
        <form onSubmit={submit} noValidate>
          <CardHeader>
            <CardTitle>{templateId ? "Edit template" : "New template"}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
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
            <MergeFieldChips target={target === "body" ? "body" : "subject line"} onInsert={insertToken} />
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
                    />
                  )}
                />
              )}
            </Field>
          </CardContent>
          <CardFooter>
            <Button type="submit" variant="primary" disabled={isSubmitting || (templateId !== null && !isDirty)}>
              <Save /> Save template
            </Button>
          </CardFooter>
        </form>
      </Card>
      <section aria-label="Preview" className="2xl:sticky 2xl:top-4">
        <h2 className="mb-2 text-sm font-semibold text-ink">Preview with sample values</h2>
        <EmailPreview subject={subject} bodyHtml={bodyHtml} />
      </section>
    </div>
  );
}
