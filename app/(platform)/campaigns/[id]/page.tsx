import { redirect } from "next/navigation";

export default async function CampaignIndexPage({ params }: PageProps<"/campaigns/[id]">) {
  const { id } = await params;
  redirect(`/campaigns/${id}/results`);
}
