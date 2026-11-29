"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import { campaignTypeOptions } from "@/config/campaign-types";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { CampaignFormValues } from "@/lib/types";
import type { WizardData } from "./wizard-config";
import { DatePicker } from "@/components/ui/date-picker";

export function DetailsStep({ owners, threshold }: Pick<WizardData, "owners" | "threshold">) {
  const { register, control, formState } = useFormContext<CampaignFormValues>();
  const { errors } = formState;
  const customThreshold = useWatch({ control, name: "strongThreshold" });

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <Field id="name" label="Campaign name" error={errors.name?.message} className="md:col-span-2">
        {(aria) => <Input {...aria} placeholder="e.g. Texas Region Roofing Recruitment" {...register("name")} />}
      </Field>
      <Field id="type" label="Campaign type" error={errors.type?.message}>
        {(aria) => (
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Select {...aria} value={field.value} onValueChange={field.onChange} options={campaignTypeOptions} />
            )}
          />
        )}
      </Field>
      <Field id="ownerId" label="Owner" error={errors.ownerId?.message}>
        {(aria) => (
          <Controller
            control={control}
            name="ownerId"
            render={({ field }) => (
              <Select
                {...aria}
                placeholder="Choose an owner"
                value={field.value}
                onValueChange={field.onChange}
                options={owners.map((owner) => ({ value: owner.id, label: owner.name }))}
              />
            )}
          />
        )}
      </Field>
      <Field id="startDate" label="Start date" error={errors.startDate?.message}>
        {(aria) => (
          <Controller control={control} name="startDate" render={({ field }) => <DatePicker {...aria} value={field.value ?? ""} onChange={field.onChange} />} />
        )}
      </Field>
      <Field id="endDate" label="End date" error={errors.endDate?.message}>
        {(aria) => (
          <Controller control={control} name="endDate" render={({ field }) => <DatePicker {...aria} value={field.value ?? ""} onChange={field.onChange} />} />
        )}
      </Field>
      <Field
        id="targetCount"
        label="Target number of profiles"
        description="How many qualified contractors this campaign aims to reach."
        error={errors.targetCount?.message}
      >
        {(aria) => (
          <Input {...aria} type="number" inputMode="numeric" min={1} {...register("targetCount", { valueAsNumber: true })} />
        )}
      </Field>
      <Field
        id="strongThreshold"
        label="Strong Match threshold"
        description={`Share of Preferred criteria a profile needs for Strong Match. The default is ${threshold}%.`}
        error={errors.strongThreshold?.message}
      >
        {(aria) => (
          <Controller
            control={control}
            name="strongThreshold"
            render={({ field }) => (
              <div className="flex h-9 items-center gap-3">
                <Checkbox
                  id="use-default-threshold"
                  checked={field.value === null}
                  onCheckedChange={(checked) => field.onChange(checked === true ? null : threshold)}
                />
                <Label htmlFor="use-default-threshold" className="font-normal text-ink-muted">
                  Use default
                </Label>
                <div className="relative w-24">
                  <Input
                    {...aria}
                    type="number"
                    min={50}
                    max={100}
                    disabled={field.value === null}
                    className="pr-7"
                    value={field.value ?? threshold}
                    onChange={(event) => field.onChange(event.target.value === "" ? Number.NaN : event.target.valueAsNumber)}
                    onBlur={field.onBlur}
                  />
                  <span aria-hidden className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-ink-muted">
                    %
                  </span>
                </div>
                {customThreshold !== null ? (
                  <span className="text-xs text-ink-muted">Custom for this campaign</span>
                ) : null}
              </div>
            )}
          />
        )}
      </Field>
      <Field
        id="description"
        label="Description"
        optional
        error={errors.description?.message}
        className="md:col-span-2"
      >
        {(aria) => (
          <Textarea {...aria} rows={3} placeholder="What is this campaign for, and who is it for?" {...register("description")} />
        )}
      </Field>
    </div>
  );
}
