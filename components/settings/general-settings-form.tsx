"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Gauge, Save, UserRound } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { campaignTypeOptions } from "@/config/campaign-types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { updateGeneralSettingsAction } from "@/lib/actions/system";
import { generalSettingsSchema } from "@/lib/schemas/settings";
import type { GeneralSettings } from "@/lib/types";

export function GeneralSettingsForm({ defaultValues }: { defaultValues: GeneralSettings }) {
  const form = useForm<GeneralSettings>({ resolver: zodResolver(generalSettingsSchema), defaultValues });
  const { errors, isSubmitting, isDirty } = form.formState;
  const threshold = useWatch({ control: form.control, name: "strongMatchThreshold" });

  const submit = form.handleSubmit(async (values) => {
    const result = await updateGeneralSettingsAction(values);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Settings saved", { description: "Campaign statuses now use the new values." });
    form.reset(result.data);
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader className="justify-start">
            <SectionIcon icon={Gauge} />
            <div>
              <CardTitle>Matching</CardTitle>
              <CardDescription>Applies to every campaign the next time results load.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              id="strongMatchThreshold"
              label="Strong Match threshold"
              description={`Profiles need every Required criterion and at least ${Number.isFinite(threshold) ? threshold : "–"}% of Preferred criteria.`}
              error={errors.strongMatchThreshold?.message}
            >
              {(aria) => (
                <Controller
                  control={form.control}
                  name="strongMatchThreshold"
                  render={({ field }) => {
                    const update = (raw: string) => field.onChange(raw === "" ? Number.NaN : Number(raw));
                    return (
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min={50}
                          max={100}
                          step={5}
                          aria-label="Strong Match threshold slider"
                          value={Number.isFinite(field.value) ? field.value : 70}
                          onChange={(event) => update(event.target.value)}
                          className="flex-1 accent-accent"
                        />
                        <div className="relative w-24">
                          <Input
                            {...aria}
                            type="number"
                            min={50}
                            max={100}
                            className="pr-7"
                            value={Number.isFinite(field.value) ? field.value : ""}
                            onChange={(event) => update(event.target.value)}
                            onBlur={field.onBlur}
                          />
                          <span aria-hidden className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-ink-muted">
                            %
                          </span>
                        </div>
                      </div>
                    );
                  }}
                />
              )}
            </Field>
            <Field id="defaultCampaignType" label="Default campaign type" error={errors.defaultCampaignType?.message}>
              {(aria) => (
                <Controller
                  control={form.control}
                  name="defaultCampaignType"
                  render={({ field }) => (
                    <Select {...aria} value={field.value} onValueChange={field.onChange} options={campaignTypeOptions} />
                  )}
                />
              )}
            </Field>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="justify-start">
            <SectionIcon icon={UserRound} />
            <div>
              <CardTitle>Sender name</CardTitle>
              <CardDescription>Shown as the sender in every recipient&apos;s inbox, next to the sender address above.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Field
              id="senderName"
              label="Name shown in the inbox"
              description="Use your team or company name so recipients recognise it."
              error={errors.senderName?.message}
            >
              {(aria) => <Input {...aria} {...form.register("senderName")} />}
            </Field>
          </CardContent>
        </Card>
      </div>
      <div className="flex items-center justify-end gap-3">
        {isDirty ? <span className="text-xs text-ink-muted">You have unsaved changes</span> : null}
        <Button type="submit" variant="primary" loading={isSubmitting} disabled={!isDirty}>
          <Save /> Save settings
        </Button>
      </div>
    </form>
  );
}

function SectionIcon({ icon: Icon }: { icon: typeof Gauge }) {
  return (
    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
      <Icon className="size-4" />
    </span>
  );
}
