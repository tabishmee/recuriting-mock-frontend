import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ServiceUnavailable } from "@/components/feedback/service-unavailable";
import { PageHeader } from "@/components/layout/page-header";
import { DataQualityCard, RecordCard } from "@/components/profiles/profile-aside";
import { ProfileGorillaLink } from "@/components/profiles/profile-gorilla-link";
import { ProfileSections } from "@/components/profiles/profile-sections";
import { ProfileStatusBadge } from "@/components/status/status-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getProfile, isProfileServiceUp } from "@/lib/data/profiles";
import { formatDate } from "@/lib/utils/format";

export async function generateMetadata({ params }: PageProps<"/profiles/[id]">): Promise<Metadata> {
  const profile = await getProfile((await params).id).catch(() => null);
  return { title: profile?.name ?? "Profile" };
}

export default async function ProfileDetailPage({ params }: PageProps<"/profiles/[id]">) {
  // Per request: the page shows times relative to now ("changed 3 hours ago").
  await connection();
  const id = (await params).id;
  let profile: Awaited<ReturnType<typeof getProfile>>;
  try {
    profile = await getProfile(id);
  } catch (error) {
    if (!(await isProfileServiceUp())) return <ServiceUnavailable what="Profile details" />;
    throw error;
  }
  if (!profile) notFound();

  const place = [profile.city, profile.state].filter(Boolean).join(", ") || "Location unknown";
  return (
    <>
      <PageHeader
        title={profile.name}
        description={[profile.legalName, place].filter(Boolean).join(" · ")}
        meta={
          <>
            <ProfileStatusBadge status={profile.status} />
            {profile.country ? <Badge tone="outline">{profile.country}</Badge> : null}
            {profile.initialClient ? <Badge tone="neutral">Initial client: {profile.initialClient}</Badge> : null}
            {profile.modifiedAt ? (
              <span className="text-xs text-ink-muted">Modified in Zoho {formatDate(profile.modifiedAt)}</span>
            ) : null}
          </>
        }
        actions={
          <>
            <Button asChild variant="ghost">
              <Link href="/profiles">
                <ArrowLeft /> All profiles
              </Link>
            </Button>
            <ProfileGorillaLink profileId={profile.id} profileName={profile.name} />
          </>
        }
      />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <ProfileSections profile={profile} />
        <aside className="flex flex-col gap-6 xl:sticky xl:top-4" aria-label="Profile record">
          <DataQualityCard issues={profile.dataIssues} />
          <RecordCard profile={profile} />
        </aside>
      </div>
    </>
  );
}
