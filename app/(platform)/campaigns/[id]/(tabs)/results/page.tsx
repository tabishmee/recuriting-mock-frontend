import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampaignInsightsView } from "@/components/campaigns/insights/campaign-insights";
import { getCampaignInsights } from "@/lib/data/campaign-results";

export const metadata: Metadata = { title: "Campaign results" };

/** The campaign at a glance, in charts. The matched profiles themselves are on the Profiles tab. */
export default async function CampaignResultsPage({ params }: PageProps<"/campaigns/[id]/results">) {
  const insights = await getCampaignInsights((await params).id);
  if (!insights) notFound();
  return <CampaignInsightsView insights={insights} />;
}
