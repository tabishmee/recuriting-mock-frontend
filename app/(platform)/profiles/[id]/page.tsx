import type { Metadata } from "next";
import { ProfileDetail } from "@/components/profiles/profile-detail";
import { getProfile } from "@/lib/data/profiles";

export async function generateMetadata({ params }: PageProps<"/profiles/[id]">): Promise<Metadata> {
  const profile = await getProfile((await params).id).catch(() => null);
  return { title: profile?.name ?? "Profile" };
}

export default async function ProfileDetailPage({ params }: PageProps<"/profiles/[id]">) {
  return <ProfileDetail profileId={(await params).id} back={{ href: "/profiles", label: "All profiles" }} />;
}
