import type { Metadata } from "next";
import { ProfileDetail } from "@/components/profiles/profile-detail";
import { getProfileTitle } from "@/lib/data/profiles";

export async function generateMetadata({ params }: PageProps<"/profiles/[id]">): Promise<Metadata> {
  return { title: await getProfileTitle((await params).id) };
}

export default async function ProfileDetailPage({ params }: PageProps<"/profiles/[id]">) {
  return <ProfileDetail profileId={(await params).id} back={{ href: "/profiles", label: "All profiles" }} />;
}
