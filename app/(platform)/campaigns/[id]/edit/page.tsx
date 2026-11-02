import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampaignWizard } from "@/components/campaign-wizard/campaign-wizard";
import { stepIndexOf } from "@/components/campaign-wizard/wizard-config";
import { PageHeader } from "@/components/layout/page-header";
import { getCampaign } from "@/lib/data/campaigns";
import { getWizardData, toFormValues } from "@/lib/data/campaign-wizard";
import { parseSelectedId } from "@/lib/schemas/queries";

export const metadata: Metadata = { title: "Edit campaign" };

export default async function EditCampaignPage({ params, searchParams }: PageProps<"/campaigns/[id]/edit">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [campaign, data] = await Promise.all([getCampaign(id), getWizardData(id)]);
  if (!campaign) notFound();

  return (
    <>
      <PageHeader title={`Edit ${campaign.name}`} description="Changes apply the next time matching runs." />
      <CampaignWizard
        data={data}
        defaultValues={toFormValues(campaign)}
        campaignId={campaign.id}
        initialStep={stepIndexOf(parseSelectedId(query, "step"))}
      />
    </>
  );
}
