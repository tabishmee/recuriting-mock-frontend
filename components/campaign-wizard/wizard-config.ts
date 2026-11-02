import type { ContentOptions } from "@/lib/data/content";
import type { CampaignFormValues, FieldDefinition, FilterPreset, SearchBox } from "@/lib/types";

/** Everything the wizard needs from the server, loaded once per page. */
export type WizardData = {
  fields: FieldDefinition[];
  searchBoxes: SearchBox[];
  presets: FilterPreset[];
  /** Active campaigns this one can exclude candidates from. */
  recruitingCampaigns: { id: string; name: string }[];
  content: ContentOptions;
  owners: { id: string; name: string }[];
  threshold: number;
};

export const WIZARD_STEPS = [
  {
    id: "details",
    label: "Details",
    description: "Name, type and timing",
    fields: ["name", "type", "ownerId", "startDate", "endDate", "targetCount", "description"],
  },
  {
    id: "criteria",
    label: "Criteria",
    description: "Who qualifies",
    fields: ["criteria", "includeMissingFields", "excludeRecruited"],
  },
  { id: "content", label: "Content", description: "Template, questions, drip", fields: ["templateId", "questionSetId", "dripSequenceId"] },
  { id: "review", label: "Review", description: "Check and run", fields: [] },
] as const satisfies readonly { id: string; label: string; description: string; fields: readonly (keyof CampaignFormValues)[] }[];

export function stepIndexOf(id: string | null): number {
  const index = WIZARD_STEPS.findIndex((step) => step.id === id);
  return index === -1 ? 0 : index;
}
