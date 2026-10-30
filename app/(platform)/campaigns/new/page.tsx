import type { Metadata } from "next";
import { CampaignWizard } from "@/components/campaign-wizard/campaign-wizard";
import { PageHeader } from "@/components/layout/page-header";
import { getNewCampaignDefaults, getWizardData } from "@/lib/data/campaign-wizard";

export const metadata: Metadata = { title: "New campaign" };

export default async function NewCampaignPage() {
  const [data, defaultValues] = await Promise.all([getWizardData(), getNewCampaignDefaults()]);
  return (
    <>
      <PageHeader
        title="New campaign"
        description="Describe the campaign, define who qualifies, pick the content, then run matching."
      />
      <CampaignWizard data={data} defaultValues={defaultValues} />
    </>
  );
}
