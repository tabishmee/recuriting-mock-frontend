import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Can } from "@/components/auth/permissions-provider";
import { PresetGallery } from "@/components/filter-presets/preset-gallery";
import { PresetStats } from "@/components/filter-presets/preset-stats";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { listFilterPresetSummaries } from "@/lib/data/filter-presets";
import { listSearchBoxes } from "@/lib/data/search-boxes";
import { getFieldLibrary } from "@/lib/data/settings";
import { parseSelectedId } from "@/lib/schemas/queries";

export const metadata: Metadata = { title: "Filter Presets" };

export default async function FilterPresetsPage({ searchParams }: PageProps<"/filter-presets">) {
  const highlightId = parseSelectedId(await searchParams, "saved");
  const [presets, fields, searchBoxes] = await Promise.all([
    listFilterPresetSummaries(),
    getFieldLibrary(),
    listSearchBoxes(),
  ]);

  return (
    <>
      <PageHeader
        title="Filter Presets"
        description="Saved criteria you can reuse. Start a campaign from a preset, or load one into any campaign's criteria."
        actions={
          <Can permission="presets.manage">
            <Button asChild variant="primary">
              <Link href="/filter-presets/new">
                <Plus /> New preset
              </Link>
            </Button>
          </Can>
        }
      />
      <PresetStats presets={presets} />
      <PresetGallery presets={presets} fields={fields} searchBoxes={searchBoxes} highlightId={highlightId} />
    </>
  );
}
