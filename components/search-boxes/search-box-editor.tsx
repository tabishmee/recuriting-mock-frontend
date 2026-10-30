"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { TagInput } from "@/components/forms/tag-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { deleteSearchBoxAction, saveSearchBoxAction } from "@/lib/actions/search-boxes";
import { searchBoxFormSchema } from "@/lib/schemas/search-box";
import type { SearchBoxFormValues } from "@/lib/types";
import { FieldChecklist } from "./field-checklist";
import { SearchBoxTestPanel, type TestResult } from "./search-box-test-panel";

type SearchBoxEditorProps = {
  boxId: string | null;
  defaultValues: SearchBoxFormValues;
  usedBy: string[];
  initialTest: TestResult | null;
};

export function SearchBoxEditor({ boxId, defaultValues, usedBy, initialTest }: SearchBoxEditorProps) {
  const router = useRouter();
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

  const remove = async () => {
    if (!boxId) return;
    const result = await deleteSearchBoxAction(boxId);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Search box deleted");
    router.replace("/search-boxes", { scroll: false });
  };

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <form onSubmit={submit} noValidate>
          <CardHeader>
            <CardTitle>{boxId ? "Edit search box" : "New search box"}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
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
          </CardContent>
          <CardFooter className="justify-between">
            {boxId ? (
              <Button variant="ghost" onClick={remove} className="hover:text-danger" disabled={usedBy.length > 0}>
                <Trash2 /> Delete
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" variant="primary" disabled={isSubmitting || (boxId !== null && !isDirty)}>
              <Save /> Save search box
            </Button>
          </CardFooter>
        </form>
      </Card>
      <SearchBoxTestPanel terms={terms} fields={fields} initialResult={initialTest} />
    </div>
  );
}
