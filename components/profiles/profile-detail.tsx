import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ServiceUnavailable } from "@/components/feedback/service-unavailable";
import { PageHeader } from "@/components/layout/page-header";
import { ProfileStatusBadge } from "@/components/status/status-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getProfile, isProfileServiceUp } from "@/lib/data/profiles";
import { formatDate } from "@/lib/utils/format";
import { DataQualityCard, RecordCard } from "./profile-aside";
import { ProfileGorillaLink } from "./profile-gorilla-link";
import { ProfileSections } from "./profile-sections";

type ProfileDetailProps = {
  profileId: string;
  /** Where "back" goes: the profile list, or the campaign the profile was opened from. */
  back: { href: string; label: string };
};

/** A full profile page. Shared by /profiles/[id] and a campaign's own profile view. */
export async function ProfileDetail({ profileId, back }: ProfileDetailProps) {
  // Per request: the page shows times relative to now ("changed 3 hours ago").
  await connection();
  let profile: Awaited<ReturnType<typeof getProfile>>;
  try {
    profile = await getProfile(profileId);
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
              <Link href={back.href}>
                <ArrowLeft /> {back.label}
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
