import type { Metadata } from "next";
import { CampaignWizard } from "@/components/campaign-wizard/campaign-wizard";
import { NoAccess } from "@/components/feedback/no-access";
import { PageHeader } from "@/components/layout/page-header";
import { getCurrentUser } from "@/lib/auth/current-user";
import { can } from "@/lib/auth/permissions";
import { getNewCampaignDefaults, getWizardData } from "@/lib/data/campaign-wizard";
import { getFilterPreset } from "@/lib/data/filter-presets";
import { parseSelectedId } from "@/lib/schemas/queries";
import { FreshOnReturn } from "@/components/forms/fresh-on-return";

export const metadata: Metadata = { title: "New campaign" };

export default async function NewCampaignPage({ searchParams }: PageProps<"/campaigns/new">) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  if (!can(user.role, "campaigns.manage")) {
    return <NoAccess message="Viewers can look at campaigns and their results, but only admins and recruiters create them." back={{ href: "/campaigns", label: "Back to campaigns" }} />;
  }
  const presetId = parseSelectedId(params, "preset");
  const [data, preset] = await Promise.all([getWizardData(), presetId ? getFilterPreset(presetId) : null]);
  const defaultValues = await getNewCampaignDefaults(preset);
  return (
    <>
      <PageHeader
        title="New campaign"
        description={
          preset
            ? `Starting from the “${preset.name}” filter preset. Its criteria are copied in; change anything you like.`
            : "Describe the campaign, define who qualifies, pick the content, then run matching."
        }
      />
      <FreshOnReturn>
        <CampaignWizard data={data} defaultValues={defaultValues} />
      </FreshOnReturn>
    </>
  );
}
