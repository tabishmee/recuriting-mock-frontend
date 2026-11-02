"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { saveFilterPresetAction } from "@/lib/actions/filter-presets";
import { filterPresetFormSchema } from "@/lib/schemas/filter-preset";
import type { CriteriaGroup, FilterPreset } from "@/lib/types";

const detailsSchema = filterPresetFormSchema.pick({ name: true, description: true });

type SavePresetDialogProps = {
  criteria: CriteriaGroup;
  disabled: boolean;
  onSaved: (preset: FilterPreset) => void;
};

/** Saves the criteria being edited as a new filter preset. */
export function SavePresetDialog({ criteria, disabled, onSaved }: SavePresetDialogProps) {
  const [open, setOpen] = useState(false);
  const form = useForm({ resolver: zodResolver(detailsSchema), defaultValues: { name: "", description: "" } });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (details) => {
    const result = await saveFilterPresetAction({ values: { ...details, criteria } });
    if (!result.ok) {
      form.setError("name", { message: result.error });
      return;
    }
    toast.success(`Saved “${result.data.name}” as a filter preset`);
    onSaved(result.data);
    form.reset();
    setOpen(false);
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" disabled={disabled} title={disabled ? "Complete every rule first" : undefined}>
          <Save /> Save as preset
        </Button>
      </DialogTrigger>
      <DialogContent
        title="Save filter preset"
        description="Reuse this logic in other campaigns. You'll find it under Filter presets."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="save-preset-form" disabled={isSubmitting}>
              Save preset
            </Button>
          </>
        }
      >
        <form id="save-preset-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
          <Field id="preset-name" label="Preset name" error={errors.name?.message}>
            {(control) => <Input {...control} autoFocus placeholder="e.g. Active roofers in TX" {...form.register("name")} />}
          </Field>
          <Field id="preset-description" label="Description" optional error={errors.description?.message}>
            {(control) => (
              <Textarea {...control} rows={2} placeholder="Who does this preset find?" {...form.register("description")} />
            )}
          </Field>
        </form>
      </DialogContent>
    </Dialog>
  );
}
