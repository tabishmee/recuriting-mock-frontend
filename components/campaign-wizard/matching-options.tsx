"use client";

import { CircleDashed, UserMinus, type LucideIcon } from "lucide-react";
import { useId, type ReactNode } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { AutoHeight } from "@/components/ui/auto-height";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { MultiSelect } from "@/components/ui/multi-select";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { CampaignFormValues, RecruitedExclusionMode } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import type { WizardData } from "./wizard-config";

type ScopedMode = Exclude<RecruitedExclusionMode, "off">;

const SCOPE_OPTIONS = [
  { value: "any_active", label: "Any active campaign" },
  { value: "selected", label: "Specific campaigns" },
] as const satisfies readonly { value: ScopedMode; label: string }[];

type OptionRowProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children?: ReactNode;
};

/** One switchable option: the whole header is the click target, extra settings slide open below. */
function OptionRow({ icon: Icon, title, description, checked, onCheckedChange, children }: OptionRowProps) {
  const id = useId();
  return (
    <div
      className={cn(
        "rounded-lg border transition-colors duration-200",
        checked ? "border-accent/40 bg-accent-soft/40" : "border-border bg-surface hover:border-border-strong",
      )}
    >
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 p-4">
        <span
          aria-hidden
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-lg transition-colors duration-200",
            checked ? "bg-accent text-accent-foreground" : "bg-surface-sunken text-ink-muted",
          )}
        >
          <Icon className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-ink">{title}</span>
          <span className="mt-0.5 block text-xs leading-5 text-ink-muted">{description}</span>
        </span>
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(next) => onCheckedChange(next === true)}
          className="mt-0.5"
        />
      </label>
      {children ? (
        <AutoHeight>{checked ? <div className="px-4 pb-4 sm:pl-16">{children}</div> : null}</AutoHeight>
      ) : null}
    </div>
  );
}

/** "Include missing fields" and "Exclude candidates in other campaigns", set next to the criteria. */
export function MatchingOptions({ recruitingCampaigns }: Pick<WizardData, "recruitingCampaigns">) {
  const { control, formState, trigger } = useFormContext<CampaignFormValues>();
  const campaignsError = formState.errors.excludeRecruited?.message;

  return (
    <Card className="mt-6 p-4 sm:p-5">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-ink">Matching options</h3>
        <p className="mt-0.5 text-xs text-ink-muted">
          How incomplete profiles and candidates already in other campaigns are handled.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <Controller
          control={control}
          name="includeMissingFields"
          render={({ field }) => (
            <OptionRow
              icon={CircleDashed}
              title="Include missing fields"
              description="Preferred criteria with no data on file count as met toward the Strong Match threshold, so profiles that haven't been completed yet stay in the recruiting pool. A missing Required value still lands in Possible Match for review."
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
        <Controller
          control={control}
          name="excludeRecruited"
          render={({ field }) => {
            const exclusion = field.value;
            const setExclusion = (next: CampaignFormValues["excludeRecruited"]) => {
              field.onChange(next);
              // Clear a stale "choose a campaign" error as soon as the choice changes.
              if (campaignsError) void trigger("excludeRecruited");
            };
            return (
              <OptionRow
                icon={UserMinus}
                title="Exclude candidates in other campaigns"
                description="Leave out profiles that are already Strong or Possible in another active campaign, so nobody is recruited twice at the same time."
                checked={exclusion.mode !== "off"}
                onCheckedChange={(checked) => setExclusion({ ...exclusion, mode: checked ? "any_active" : "off" })}
              >
                <div className="flex flex-col gap-3">
                  <SegmentedControl
                    aria-label="Which campaigns to exclude from"
                    size="sm"
                    className="self-start"
                    options={SCOPE_OPTIONS}
                    value={exclusion.mode === "selected" ? "selected" : "any_active"}
                    onValueChange={(mode) => setExclusion({ ...exclusion, mode })}
                  />
                  {recruitingCampaigns.length === 0 ? (
                    <p className="text-xs text-ink-muted">
                      No other campaign is active right now. The exclusion applies as soon as one is.
                    </p>
                  ) : null}
                  <AutoHeight>
                    {exclusion.mode === "selected" ? (
                      <div className="flex flex-col gap-1.5 pt-0.5">
                        <MultiSelect
                          id="exclude-campaigns"
                          label="Campaigns to exclude from"
                          placeholder="Choose campaigns"
                          options={recruitingCampaigns.map((campaign) => ({ value: campaign.id, label: campaign.name }))}
                          value={exclusion.campaignIds}
                          onValueChange={(campaignIds) => setExclusion({ ...exclusion, campaignIds })}
                          aria-invalid={campaignsError ? true : undefined}
                          aria-describedby={campaignsError ? "exclude-campaigns-error" : undefined}
                          className="sm:max-w-md"
                        />
                        {campaignsError ? (
                          <p id="exclude-campaigns-error" role="alert" className="text-xs font-medium text-danger">
                            {campaignsError}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </AutoHeight>
                </div>
              </OptionRow>
            );
          }}
        />
      </div>
    </Card>
  );
}
