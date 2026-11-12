import { Megaphone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeletePresetButton } from "@/components/filter-presets/delete-preset-button";
import { PresetEditor } from "@/components/filter-presets/preset-editor";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getFilterPresetSummary, listFilterPresets } from "@/lib/data/filter-presets";
import { listSearchBoxes } from "@/lib/data/search-boxes";
import { getFilterableFields, getGeneralSettings } from "@/lib/data/settings";
import { formatDate } from "@/lib/utils/format";
import { FreshOnReturn } from "@/components/forms/fresh-on-return";

export const metadata: Metadata = { title: "Edit filter preset" };

export default async function EditFilterPresetPage({ params }: PageProps<"/filter-presets/[id]">) {
  const { id } = await params;
  const [preset, fields, searchBoxes, presets, settings] = await Promise.all([
    getFilterPresetSummary(id),
    getFilterableFields(),
    listSearchBoxes(),
    listFilterPresets(),
    getGeneralSettings(),
  ]);
  if (!preset) notFound();

  return (
    <>
      <PageHeader
        title={preset.name}
        description={preset.description || "Edit the name, description and criteria of this preset."}
        meta={
          <>
            <Badge tone="neutral">Created {formatDate(preset.createdAt)} by {preset.createdByName}</Badge>
            <Badge tone={preset.usedIn.length ? "accent" : "outline"}>
              {preset.usedIn.length ? `Used in ${preset.usedIn.length} campaign${preset.usedIn.length === 1 ? "" : "s"}` : "Not used yet"}
            </Badge>
          </>
        }
        actions={
          <>
            <DeletePresetButton preset={preset} />
            <Button asChild variant="secondary">
              <Link href={`/campaigns/new?preset=${preset.id}`}>
                <Megaphone /> Use in new campaign
              </Link>
            </Button>
          </>
        }
      />
      <FreshOnReturn>
        <PresetEditor
          key={preset.updatedAt}
          presetId={preset.id}
          defaultValues={{ name: preset.name, description: preset.description, criteria: preset.criteria }}
          fields={fields}
          searchBoxes={searchBoxes}
          presets={presets.filter((candidate) => candidate.id !== preset.id)}
          defaultThreshold={settings.strongMatchThreshold}
          usedIn={preset.usedIn}
        />
      </FreshOnReturn>
    </>
  );
}
