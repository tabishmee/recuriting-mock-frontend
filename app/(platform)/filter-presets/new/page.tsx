import type { Metadata } from "next";
import { PresetEditor } from "@/components/filter-presets/preset-editor";
import { PageHeader } from "@/components/layout/page-header";
import { listFilterPresets } from "@/lib/data/filter-presets";
import { listSearchBoxes } from "@/lib/data/search-boxes";
import { getFilterableFields, getGeneralSettings } from "@/lib/data/settings";
import type { FilterPresetFormValues } from "@/lib/types";
import { FreshOnReturn } from "@/components/forms/fresh-on-return";

export const metadata: Metadata = { title: "New filter preset" };

const EMPTY_PRESET: FilterPresetFormValues = {
  name: "",
  description: "",
  criteria: {
    id: "root",
    kind: "group",
    combinator: "and",
    children: [
      {
        id: "rule-1",
        kind: "rule",
        source: { type: "field", fieldKey: "" },
        operator: "is_any_of",
        value: { kind: "list", values: [] },
        importance: "required",
      },
    ],
  },
};

export default async function NewFilterPresetPage() {
  const [fields, searchBoxes, presets, settings] = await Promise.all([
    getFilterableFields(),
    listSearchBoxes(),
    listFilterPresets(),
    getGeneralSettings(),
  ]);
  return (
    <>
      <PageHeader
        title="New filter preset"
        description="Build the criteria once, then start campaigns from it or load it into any campaign's criteria."
      />
      <FreshOnReturn>
        <PresetEditor
          presetId={null}
          defaultValues={EMPTY_PRESET}
          fields={fields}
          searchBoxes={searchBoxes}
          presets={presets}
          defaultThreshold={settings.strongMatchThreshold}
          usedIn={[]}
        />
      </FreshOnReturn>
    </>
  );
}
