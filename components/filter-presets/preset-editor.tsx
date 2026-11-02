"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { CriteriaBuilder } from "@/components/criteria-builder/criteria-builder";
import { LogicSentence } from "@/components/criteria-builder/logic-sentence";
import { MatchEstimate } from "@/components/criteria-builder/match-estimate";
import { CampaignStatusBadge } from "@/components/status/status-badges";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { saveFilterPresetAction } from "@/lib/actions/filter-presets";
import type { PresetUsage } from "@/lib/data/filter-presets";
import { DEFAULT_MATCHING_OPTIONS } from "@/lib/schemas/campaign";
import { filterPresetFormSchema } from "@/lib/schemas/filter-preset";
import type { FieldDefinition, FilterPreset, FilterPresetFormValues, SearchBox } from "@/lib/types";

type PresetEditorProps = {
  /** Null for a new preset. */
  presetId: string | null;
  defaultValues: FilterPresetFormValues;
  fields: FieldDefinition[];
  searchBoxes: SearchBox[];
  /** Other presets, offered in "Load preset" as a starting point. */
  presets: FilterPreset[];
  defaultThreshold: number;
  usedIn: PresetUsage[];
};

/** Name, description and criteria of one preset, with a live preview of who it finds. */
export function PresetEditor(props: PresetEditorProps) {
  const { presetId, defaultValues, fields, searchBoxes, presets, defaultThreshold, usedIn } = props;
  const router = useRouter();
  const [attempted, setAttempted] = useState(false);
  const [saving, startSaving] = useTransition();
  const form = useForm<FilterPresetFormValues>({
    resolver: zodResolver(filterPresetFormSchema),
    defaultValues,
    mode: "onTouched",
  });
  const { errors } = form.formState;
  const criteria = useWatch({ control: form.control, name: "criteria" });

  const save = form.handleSubmit(
    (values) =>
      startSaving(async () => {
        const result = await saveFilterPresetAction({ id: presetId ?? undefined, values });
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        toast.success(presetId ? `Saved “${result.data.name}”` : `Created “${result.data.name}”`);
        router.push(`/filter-presets?saved=${result.data.id}`);
      }),
    () => toast.error("Some fields still need attention."),
  );

  return (
    <form
      noValidate
      aria-label={presetId ? "Edit filter preset" : "New filter preset"}
      onSubmit={(event) => {
        setAttempted(true);
        void save(event);
      }}
    >
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card className="grid grid-cols-1 gap-5 p-5">
            <Field id="preset-name" label="Preset name" error={errors.name?.message}>
              {(aria) => <Input {...aria} placeholder="e.g. Active roofers in TX" {...form.register("name")} />}
            </Field>
            <Field
              id="preset-description"
              label="Description"
              optional
              description="Shown on the preset card, so teammates know when to use it."
              error={errors.description?.message}
            >
              {(aria) => (
                <Textarea {...aria} rows={2} placeholder="Who does this preset find?" {...form.register("description")} />
              )}
            </Field>
          </Card>
          <Controller
            control={form.control}
            name="criteria"
            render={({ field }) => (
              <CriteriaBuilder
                value={field.value}
                onChange={field.onChange}
                fields={fields}
                searchBoxes={searchBoxes}
                presets={presets}
                showErrors={attempted}
                canSavePreset={false}
              />
            )}
          />
        </div>

        <aside className="flex flex-col gap-4 xl:sticky xl:top-4" aria-label="Preset preview">
          <Card className="p-4">
            <h2 className="mb-2 text-sm font-semibold text-ink">Logic in plain English</h2>
            <LogicSentence criteria={criteria} fields={fields} searchBoxes={searchBoxes} />
          </Card>
          <Card className="p-4">
            <MatchEstimate
              settings={{ criteria, strongThreshold: null, ...DEFAULT_MATCHING_OPTIONS }}
              defaultThreshold={defaultThreshold}
            />
          </Card>
          {presetId ? (
            <Card className="p-4">
              <h2 className="mb-2 text-sm font-semibold text-ink">Used in campaigns</h2>
              {usedIn.length ? (
                <ul className="mb-3 flex flex-col gap-1.5">
                  {usedIn.map((campaign) => (
                    <li key={campaign.id} className="flex items-center justify-between gap-2 text-sm">
                      <Link
                        href={`/campaigns/${campaign.id}/criteria`}
                        className="min-w-0 truncate font-medium text-ink hover:text-accent hover:underline"
                      >
                        {campaign.name}
                      </Link>
                      <CampaignStatusBadge status={campaign.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mb-3 text-sm text-ink-muted">No campaign uses this preset yet.</p>
              )}
              <p className="flex gap-2 text-xs leading-5 text-ink-muted">
                <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                Campaigns keep their own copy of the criteria, so saving changes here never changes a campaign.
              </p>
            </Card>
          ) : null}
        </aside>
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 -mb-5 mt-8 flex flex-wrap items-center justify-end gap-2 border-t border-border bg-background px-4 py-3 sm:-mx-6 sm:-mb-6 sm:px-6 lg:-mx-8 lg:-mb-8 lg:px-8">
        <Button asChild variant="ghost">
          <Link href="/filter-presets">Cancel</Link>
        </Button>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? <Loader2 className="animate-spin" /> : <Save />}
          {presetId ? "Save changes" : "Create preset"}
        </Button>
      </div>
    </form>
  );
}
