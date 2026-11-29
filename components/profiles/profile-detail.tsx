import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ServiceUnavailable } from "@/components/feedback/service-unavailable";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getProfile, isProfileServiceUp } from "@/lib/data/profiles";
import { insurancePolicies, isoDay } from "@/lib/profiles/detail";
import { realNow } from "@/lib/utils/clock";
import { ClientProgramsTab } from "./detail/client-programs";
import { PeopleTable } from "./detail/people-table";
import { ProfileHeader } from "./detail/profile-header";
import { ProfileTabs, type ProfileTab } from "./detail/profile-tabs";
import { CertificationsTab, FortifiedTab, InsuranceTab, LicensesTab } from "./detail/record-tabs";
import { DataQualityTab, qualityOf } from "./profile-aside";
import { ProfileOverview } from "./profile-sections";

type ProfileDetailProps = {
  profileId: string;
  /** Where "back" goes: the profile list, or the campaign the profile was opened from. */
  back: { href: string; label: string };
};

/** A full profile page. Shared by /profiles/[id] and a campaign's own profile view. */
export async function ProfileDetail({ profileId, back }: ProfileDetailProps) {
  // Per request: expiry hints and "synced 3 hours ago" are relative to now.
  await connection();
  let profile: Awaited<ReturnType<typeof getProfile>>;
  try {
    // Cached read, so the session is confirmed alongside it.
    [profile] = await Promise.all([getProfile(profileId), getCurrentUser()]);
  } catch (error) {
    if (!(await isProfileServiceUp())) return <ServiceUnavailable what="Profile details" />;
    throw error;
  }
  if (!profile) notFound();

  const today = isoDay(realNow());
  const quality = qualityOf(profile);
  const policies = insurancePolicies(profile.values, today).length;
  const tabs: (ProfileTab | null)[] = [
    { id: "overview", label: "Overview", content: <ProfileOverview profile={profile} /> },
    { id: "people", label: "People", count: profile.personnel.length, content: <PeopleTable people={profile.personnel} today={today} /> },
    { id: "licenses", label: "Licenses", count: profile.licenses.length, content: <LicensesTab licenses={profile.licenses} today={today} /> },
    {
      id: "certifications",
      label: "Certifications",
      count: profile.certifications.length,
      content: <CertificationsTab certifications={profile.certifications} today={today} />,
    },
    { id: "programs", label: "Client programs", count: profile.clientSections.length, content: <ClientProgramsTab programs={profile.clientSections} /> },
    {
      id: "insurance",
      label: "Insurance & COI",
      count: policies + profile.coiRequests.length + profile.icuUploads.length,
      content: <InsuranceTab profile={profile} today={today} />,
    },
    profile.fortifiedPersonnel.length
      ? { id: "fortified", label: "FORTIFIED", count: profile.fortifiedPersonnel.length, content: <FortifiedTab people={profile.fortifiedPersonnel} /> }
      : null,
    { id: "quality", label: "Data quality", count: quality.count, alert: true, content: <DataQualityTab profile={profile} /> },
  ];

  return (
    <>
      <ProfileHeader profile={profile} back={back} today={today} qualityCount={quality.count} />
      <ProfileTabs tabs={tabs.filter((tab) => tab !== null)} />
    </>
  );
}
