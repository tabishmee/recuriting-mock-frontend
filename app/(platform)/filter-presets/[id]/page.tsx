import { Megaphone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeletePresetButton } from "@/components/filter-presets/delete-preset-button";
import { PresetEditor } from "@/components/filter-presets/preset-editor";
import { PresetReadonly } from "@/components/filter-presets/preset-readonly";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getFilterPresetSummary, listFilterPresets } from "@/lib/data/filter-presets";
import { listSearchBoxes } from "@/lib/data/search-boxes";
import { getCurrentUser } from "@/lib/auth/current-user";
import { can } from "@/lib/auth/permissions";
import { getFieldLibrary, getFilterableFields, getGeneralSettings } from "@/lib/data/settings";
import { formatDate } from "@/lib/utils/format";
import { FreshOnReturn } from "@/components/forms/fresh-on-return";

export const metadata: Metadata = { title: "Edit filter preset" };

export default async function EditFilterPresetPage({ params }: PageProps<"/filter-presets/[id]">) {
  const { id } = await params;
  const [preset, fields, searchBoxes, presets, settings, library, user] = await Promise.all([
    getFilterPresetSummary(id),
    getFilterableFields(),
    listSearchBoxes(),
    listFilterPresets(),
    getGeneralSettings(),
    getFieldLibrary(),
    getCurrentUser(),
  ]);
  if (!preset) notFound();
  const canManage = can(user.role, "presets.manage");
  const canUse = can(user.role, "campaigns.manage");

  return (
    <>
      <PageHeader
        title={preset.name}
        description={preset.description || (canManage ? "Edit the name, description and criteria of this preset." : "Saved criteria the team reuses across campaigns.")}
        meta={
          <>
            <Badge tone="neutral">Created {formatDate(preset.createdAt)} by {preset.createdByName}</Badge>
            <Badge tone={preset.usedIn.length ? "accent" : "outline"}>
              {preset.usedIn.length ? `Used in ${preset.usedIn.length} campaign${preset.usedIn.length === 1 ? "" : "s"}` : "Not used yet"}
            </Badge>
          </>
        }
        actions={
          canManage || canUse ? (
            <>
              {canManage ? <DeletePresetButton preset={preset} /> : null}
              {canUse ? (
                <Button asChild variant="secondary">
                  <Link href={`/campaigns/new?preset=${preset.id}`}>
                    <Megaphone /> Use in new campaign
                  </Link>
                </Button>
              ) : null}
            </>
          ) : undefined
        }
      />
      {canManage ? (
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
      ) : (
        <PresetReadonly preset={preset} fields={library} searchBoxes={searchBoxes} />
      )}
    </>
  );
}
