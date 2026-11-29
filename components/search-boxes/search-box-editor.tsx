"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { TagInput } from "@/components/forms/tag-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ViewOnlyNote } from "@/components/feedback/no-access";
import { deleteSearchBoxAction, saveSearchBoxAction } from "@/lib/actions/search-boxes";
import { searchBoxFormSchema } from "@/lib/schemas/search-box";
import type { SearchBoxFormValues } from "@/lib/types";
import { FieldChecklist, type SearchableFieldOption } from "./field-checklist";
import { SearchBoxTestPanel, type TestResult } from "./search-box-test-panel";

type SearchBoxEditorProps = {
  boxId: string | null;
  defaultValues: SearchBoxFormValues;
  /** Every text field a box can search. */
  fieldOptions: SearchableFieldOption[];
  usedBy: string[];
  initialTest: TestResult | null;
  /** View only (roles without searchBoxes.manage): fields are disabled and nothing can be saved or deleted. */
  readOnly?: boolean;
};

export function SearchBoxEditor({ boxId, defaultValues, fieldOptions, usedBy, initialTest, readOnly = false }: SearchBoxEditorProps) {
  const router = useRouter();
  const fieldLabels = useMemo(() => Object.fromEntries(fieldOptions.map((field) => [field.key, field.label])), [fieldOptions]);
  const form = useForm<SearchBoxFormValues>({ resolver: zodResolver(searchBoxFormSchema), defaultValues });
  const { errors, isSubmitting, isDirty } = form.formState;
  const [terms, fields] = useWatch({ control: form.control, name: ["terms", "fields"] });

  const submit = form.handleSubmit(async (values) => {
    const result = await saveSearchBoxAction(values, boxId ?? undefined);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`Saved “${result.data.name}”`);
    form.reset(values);
    if (!boxId) router.replace(`/search-boxes?id=${result.data.id}`, { scroll: false });
  });

  const [confirming, setConfirming] = useState(false);
  const [deleting, startDelete] = useTransition();

  const remove = () => {
    setConfirming(false);
    if (!boxId) return;
    startDelete(async () => {
      const result = await deleteSearchBoxAction(boxId);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`Deleted “${defaultValues.name}”`);
      router.replace("/search-boxes", { scroll: false });
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <form onSubmit={submit} noValidate>
          <CardHeader>
            <CardTitle>{readOnly ? defaultValues.name : boxId ? "Edit search box" : "New search box"}</CardTitle>
          </CardHeader>
          <CardContent>
            <fieldset disabled={readOnly} className="flex min-w-0 flex-col gap-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field id="box-name" label="Name" error={errors.name?.message}>
                  {(aria) => <Input {...aria} placeholder="e.g. Roofing" {...form.register("name")} />}
                </Field>
                <Field id="box-description" label="Description" optional error={errors.description?.message}>
                  {(aria) => <Input {...aria} placeholder="What this box finds" {...form.register("description")} />}
                </Field>
              </div>
              <Field
                id="box-terms"
                label="Search terms"
                description="A profile matches when any term appears in any selected field (not case-sensitive)."
                error={errors.terms?.message ?? errors.terms?.root?.message}
              >
                {(aria) => (
                  <Controller
                    control={form.control}
                    name="terms"
                    render={({ field }) => <TagInput {...aria} value={field.value} onChange={field.onChange} />}
                  />
                )}
              </Field>
              <Field id="box-fields" label="Fields to search" error={errors.fields?.message ?? errors.fields?.root?.message}>
                {(aria) => (
                  <Controller
                    control={form.control}
                    name="fields"
                    render={({ field }) => (
                      <FieldChecklist
                        options={fieldOptions}
                        value={field.value}
                        onChange={field.onChange}
                        invalid={Boolean(aria["aria-invalid"])}
                        describedBy={aria["aria-describedby"]}
                      />
                    )}
                  />
                )}
              </Field>
              {usedBy.length ? (
                <p className="text-xs text-ink-muted">Used by {usedBy.join(", ")}. Edits change their results on the next run.</p>
              ) : null}
            </fieldset>
          </CardContent>
          {readOnly ? (
            <CardFooter className="justify-start">
              <ViewOnlyNote>View only. Admins and recruiters can change search boxes.</ViewOnlyNote>
            </CardFooter>
          ) : (
            <CardFooter className="justify-between">
              {boxId ? (
                <Button variant="ghost" onClick={() => setConfirming(true)} className="text-danger hover:text-danger" disabled={deleting}>
                  <Trash2 /> {deleting ? "Deleting…" : "Delete"}
                </Button>
              ) : (
                <span />
              )}
              <Button type="submit" variant="primary" loading={isSubmitting} disabled={boxId !== null && !isDirty}>
                <Save /> Save search box
              </Button>
            </CardFooter>
          )}
        </form>
      </Card>
      <SearchBoxTestPanel terms={terms} fields={fields} fieldLabels={fieldLabels} initialResult={initialTest} />
      <ConfirmDeleteDialog
        item={confirming ? defaultValues.name : null}
        title={(name) => (usedBy.length ? `“${name}” can't be deleted yet` : `Delete “${name}”?`)}
        confirmLabel="Delete search box"
        blocked={usedBy.length > 0}
        onCancel={() => setConfirming(false)}
        onConfirm={remove}
      >
        {() =>
          usedBy.length ? (
            <>
              <p>
                {usedBy.length === 1 ? "This campaign uses" : "These campaigns use"} the search box in{" "}
                {usedBy.length === 1 ? "its" : "their"} criteria: <span className="font-medium text-ink">{usedBy.join(", ")}</span>.
              </p>
              <p>Remove it from the criteria there, or delete the campaign, and then delete the search box.</p>
            </>
          ) : (
            <p>No campaign uses this search box. It will be removed from the criteria builder.</p>
          )
        }
      </ConfirmDeleteDialog>
    </div>
  );
}
