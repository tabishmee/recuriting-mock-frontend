import type { Metadata } from "next";
import { ProfileDetail } from "@/components/profiles/profile-detail";
import { getProfileTitle } from "@/lib/data/profiles";

type Props = PageProps<"/campaigns/[id]/profiles/[profileId]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: await getProfileTitle((await params).profileId) };
}

/** A profile opened from a campaign: same page, but "back" returns to that campaign's profiles. */
export default async function CampaignProfilePage({ params }: Props) {
  const { id, profileId } = await params;
  return <ProfileDetail profileId={profileId} back={{ href: `/campaigns/${id}/profiles`, label: "Back to campaign" }} />;
}
