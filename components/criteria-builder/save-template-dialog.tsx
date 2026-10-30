"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { saveCriteriaTemplateAction } from "@/lib/actions/campaigns";
import { saveCriteriaTemplateSchema } from "@/lib/schemas/criteria";
import type { CriteriaGroup, CriteriaTemplate } from "@/lib/types";

const nameSchema = saveCriteriaTemplateSchema.pick({ name: true });

type SaveTemplateDialogProps = {
  criteria: CriteriaGroup;
  disabled: boolean;
  onSaved: (template: CriteriaTemplate) => void;
};

export function SaveTemplateDialog({ criteria, disabled, onSaved }: SaveTemplateDialogProps) {
  const [open, setOpen] = useState(false);
  const form = useForm({ resolver: zodResolver(nameSchema), defaultValues: { name: "" } });

  const submit = form.handleSubmit(async ({ name }) => {
    const result = await saveCriteriaTemplateAction({ name, criteria });
    if (!result.ok) {
      form.setError("name", { message: result.error });
      return;
    }
    toast.success(`Saved “${result.data.name}” as a criteria template`);
    onSaved(result.data);
    form.reset();
    setOpen(false);
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" disabled={disabled} title={disabled ? "Complete every rule first" : undefined}>
          <Save /> Save as template
        </Button>
      </DialogTrigger>
      <DialogContent
        title="Save criteria template"
        description="Reuse this logic in other campaigns."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="save-template-form" disabled={form.formState.isSubmitting}>
              Save template
            </Button>
          </>
        }
      >
        <form id="save-template-form" onSubmit={submit} noValidate>
          <Field id="template-name" label="Template name" error={form.formState.errors.name?.message}>
            {(control) => <Input {...control} autoFocus placeholder="e.g. Active roofers in TX" {...form.register("name")} />}
          </Field>
        </form>
      </DialogContent>
    </Dialog>
  );
}
