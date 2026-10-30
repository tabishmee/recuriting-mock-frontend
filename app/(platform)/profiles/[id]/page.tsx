import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DataQualityCard, ProfileCampaignsCard } from "@/components/profiles/profile-aside";
import { ProfileSections } from "@/components/profiles/profile-sections";
import { ProfileStatusBadge } from "@/components/status/status-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getProfile, getProfileCampaigns } from "@/lib/data/profiles";
import { formatRelative } from "@/lib/utils/format";

export async function generateMetadata({ params }: PageProps<"/profiles/[id]">): Promise<Metadata> {
  const profile = await getProfile((await params).id);
  return { title: profile?.profileName ?? "Profile" };
}

export default async function ProfileDetailPage({ params }: PageProps<"/profiles/[id]">) {
  const { id } = await params;
  const [profile, memberships] = await Promise.all([getProfile(id), getProfileCampaigns(id)]);
  if (!profile) notFound();

  return (
    <>
      <PageHeader
        title={profile.profileName}
        description={`${profile.legalCompanyName} · ${[profile.city, profile.state].filter(Boolean).join(", ") || "Location unknown"}`}
        meta={
          <>
            <ProfileStatusBadge status={profile.profileStatus} />
            <Badge tone="outline">{profile.id}</Badge>
            <span className="text-xs text-ink-muted">Synced {formatRelative(profile.lastSyncedAt)}</span>
          </>
        }
        actions={
          <Button asChild variant="secondary">
            <Link href="/profiles">
              <ArrowLeft /> All profiles
            </Link>
          </Button>
        }
      />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <ProfileSections profile={profile} />
        <aside className="flex flex-col gap-6" aria-label="Profile status">
          <DataQualityCard issues={profile.dataIssues} />
          <ProfileCampaignsCard memberships={memberships} />
        </aside>
      </div>
    </>
  );
}
