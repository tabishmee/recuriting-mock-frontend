import type { MatchStatus, Page, Profile, ProfileFilters, SortParam } from "@/lib/types";
import { compareBy, paginate, readDb } from "./db";
import { evaluateCampaign } from "./matching-service";

export type ProfileListItem = Pick<
  Profile,
  | "id"
  | "profileName"
  | "legalCompanyName"
  | "profileStatus"
  | "city"
  | "state"
  | "initialClient"
  | "activeClients"
  | "servicesPerformed"
  | "credentialingEmail"
  | "businessPhone"
  | "yearFounded"
  | "numberOfEmployees"
  | "dataIssues"
  | "lastSyncedAt"
>;

export type ProfileQuery = { page: number; pageSize: number; filters: ProfileFilters; sort: SortParam };

const SORTABLE: Record<string, (profile: Profile) => string | number | null> = {
  profileName: (profile) => profile.profileName,
  state: (profile) => profile.state,
  profileStatus: (profile) => profile.profileStatus,
  initialClient: (profile) => profile.initialClient,
  yearFounded: (profile) => profile.yearFounded,
  numberOfEmployees: (profile) => profile.numberOfEmployees,
  lastSyncedAt: (profile) => profile.lastSyncedAt,
};

function matchesFilters(profile: Profile, filters: ProfileFilters): boolean {
  const { state, profileStatus, initialClient, services, dataIssues } = filters;
  if (state.length && !(profile.state && state.includes(profile.state))) return false;
  if (profileStatus.length && !profileStatus.includes(profile.profileStatus)) return false;
  if (initialClient.length && !(profile.initialClient && initialClient.includes(profile.initialClient))) return false;
  if (services.length) {
    const offers = { Roofing: profile.servicesRoofing, GC: profile.servicesGC };
    if (!services.some((service) => offers[service])) return false;
  }
  if (dataIssues.length) {
    const hasIssues = profile.dataIssues.length > 0;
    const ok = dataIssues.some((issue) =>
      issue === "any" ? hasIssues : issue === "none" ? !hasIssues : profile.dataIssues.includes(issue),
    );
    if (!ok) return false;
  }
  return true;
}

function toListItem(profile: Profile): ProfileListItem {
  const { id, profileName, legalCompanyName, profileStatus, city, state, initialClient, activeClients } = profile;
  const { servicesPerformed, credentialingEmail, businessPhone, yearFounded, numberOfEmployees } = profile;
  return {
    id, profileName, legalCompanyName, profileStatus, city, state, initialClient, activeClients,
    servicesPerformed, credentialingEmail, businessPhone, yearFounded, numberOfEmployees,
    dataIssues: profile.dataIssues,
    lastSyncedAt: profile.lastSyncedAt,
  };
}

/** Filtered, sorted, paginated profiles. Only the requested page leaves the data layer. */
export async function getProfiles(query: ProfileQuery): Promise<Page<ProfileListItem>> {
  return readDb((db) => {
    const filtered = db.profiles.filter((profile) => matchesFilters(profile, query.filters));
    const sorter = query.sort && SORTABLE[query.sort.id];
    if (sorter && query.sort) filtered.sort(compareBy(sorter, query.sort.desc));
    const page = paginate(filtered, query.page, query.pageSize);
    return { ...page, rows: page.rows.map(toListItem) };
  });
}

export async function getProfile(id: string): Promise<Profile | null> {
  return readDb((db) => db.profilesById.get(id) ?? null);
}

export async function getProfileStats() {
  return readDb((db) => {
    const byIssue: Record<string, number> = {};
    let flagged = 0;
    for (const profile of db.profiles) {
      if (profile.dataIssues.length) flagged += 1;
      for (const issue of profile.dataIssues) byIssue[issue] = (byIssue[issue] ?? 0) + 1;
    }
    return { total: db.profiles.length, flagged, byIssue };
  });
}

/** Regions that actually appear in the data, for the State filter. */
export async function getProfileStateOptions(): Promise<string[]> {
  return readDb((db) =>
    [...new Set(db.profiles.flatMap((profile) => (profile.state ? [profile.state] : [])))].sort(),
  );
}

export type ProfileCampaignMembership = {
  campaignId: string;
  campaignName: string;
  status: MatchStatus;
  needsReview: boolean;
};

/** Campaigns in which this profile currently qualifies (Strong or Possible). */
export async function getProfileCampaigns(profileId: string): Promise<ProfileCampaignMembership[]> {
  return readDb((db) =>
    db.campaigns.flatMap((campaign) => {
      const match = evaluateCampaign(db, campaign).find((result) => result.profile.id === profileId);
      if (!match || match.status === "ncq") return [];
      return [{ campaignId: campaign.id, campaignName: campaign.name, status: match.status, needsReview: match.needsReview }];
    }),
  );
}
