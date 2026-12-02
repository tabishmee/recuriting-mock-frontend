import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { ApiError } from "@/lib/api/client";
import { profilesApi, type ProfileListParams } from "@/lib/api/profiles";
import { isApiHealthy } from "@/lib/api/server";
import { getCurrentUser } from "@/lib/auth/current-user";
import type { ColumnOptions, Page, ProfileColumn, ProfileDetail, ProfileFilterOptions, ProfileRow } from "@/lib/types";
import { demoProfiles } from "@/lib/demo/store";

export type ProfileQuery = ProfileListParams;

// Synced data changes only when a Zoho sync runs, so short-lived caches are safe. The API caches too.
const PAGE_LIFE = { stale: 30, revalidate: 60, expire: 300 };
const REFERENCE_LIFE = { stale: 60, revalidate: 300, expire: 3600 };
const DEMO_MODE = process.env.DEMO_MODE !== "false";

const demoNames = [
  "Northstar Restoration Group", "Blue Ridge Roofing Co.", "Cedar & Stone Builders", "Harborlight Property Response",
  "Summit Contents & Care", "Evergreen Mitigation Partners", "Ironwood Emergency Services", "Lakeside Recovery Network",
  "Redwood Commercial Builders", "Pioneer Plumbing & Restoration", "Silverline Claims Contractors", "Canyon State Cleanup",
  "Atlantic Coast Restoration", "Maplewood Restoration", "Desert Horizon Contractors", "Peakline Recovery",
  "Prairie State Mitigation", "Bayview Emergency Repair", "Golden Gate Property Response", "Twin Pines Builders",
  "Magnolia Claims Solutions", "Highland Restoration Works", "Metroline General Contractors", "Riverside Contents",
  "Copper Creek Roofing", "Oak & River Services", "Seabreeze Mitigation", "Granite Peak Restoration",
  "Arrowhead Property Care", "Capital City Builders", "Sunrise Restoration Network", "White Pine Emergency",
  "Central Valley Repair", "Bluebonnet Response", "Everglade Restoration", "Front Range Contractors",
  "Lake County Recovery", "Great Lakes Mitigation", "Southern Cross Builders", "Cascade Emergency Services",
  "Pacific View Restoration", "Mountain West Contractors", "Chesapeake Property Response", "Heartland Recovery",
  "Cityline Contents", "Greenbelt Restoration", "Red Clay Roofing", "North Point Mitigation",
  "Cobalt Restoration Group", "Liberty Emergency Services", "Summit View Builders", "Rainforest Response",
  "Sterling Property Care", "Indigo Restoration", "Landmark Contractors", "Blue Sky Mitigation",
  "Palisade Recovery", "Cedar Valley Services", "Metro Restoration Partners", "Brightline Property Response",
];

const demoLocations = [
  ["Austin", "TX"], ["Charlotte", "NC"], ["Denver", "CO"], ["Tampa", "FL"], ["Phoenix", "AZ"], ["Portland", "OR"],
  ["Nashville", "TN"], ["Chicago", "IL"], ["Sacramento", "CA"], ["Kansas City", "MO"], ["Atlanta", "GA"], ["Las Vegas", "NV"],
  ["Miami", "FL"], ["Boston", "MA"], ["Seattle", "WA"], ["Dallas", "TX"], ["San Diego", "CA"], ["Columbus", "OH"],
];

const demoStatuses = ["Active", "Active", "Active", "Pending", "Review", "Active"];
const demoEmployees = ["1-10", "11-50", "11-50", "51-100", "51-100", "101-500"];
const demoServices = [
  ["Water Mitigation", "Fire & Smoke"], ["Roofing", "GC"], ["GC", "Plumbing"], ["Mold", "Contents"],
  ["Boardup & Tarping", "Tree Removal"], ["Contents", "Fire & Smoke"], ["Water Mitigation", "Mold", "Plumbing"],
];
const demoClients = ["Lone Star Mutual", "Piedmont Assurance", "Frontier Home", "Coastal Shield", "Desert Peak", "Cascade Preferred", "Midwest Home"];

function demoProfileList(): ProfileDetail[] {
  const demoNow = Date.UTC(2026, 11, 2, 12, 0, 0);
  return demoNames.map((name, index) => {
    const base = demoProfiles[index % demoProfiles.length];
    const [city, state] = demoLocations[index % demoLocations.length];
    const services = demoServices[index % demoServices.length];
    const status = demoStatuses[index % demoStatuses.length];
    const client = demoClients[index % demoClients.length];
    const id = `pro-demo-${String(index + 1).padStart(3, "0")}`;
    const issues: ProfileDetail["dataIssues"] =
      index % 11 === 2 ? ["expired_cpl"] :
      index % 13 === 4 ? ["missing_email"] :
      index % 17 === 7 ? ["missing_phone", "missing_year_founded"] :
      index % 19 === 9 ? ["invalid_email"] : [];
    const values = {
      ...base.values,
      name,
      status,
      legalName: name,
      dba: index % 5 === 0 ? `${name} — ${city}` : name,
      city,
      state,
      zip: String(10001 + index * 137),
      address: `${100 + index * 19} ${["Main Street", "Market Avenue", "Commerce Blvd", "Oak Road"][index % 4]}`,
      country: "United States",
      location: `${city}, ${state}`,
      initialClient: client,
      activeClients: index % 4 === 0 ? `${client}; ${demoClients[(index + 2) % demoClients.length]}` : client,
      employees: demoEmployees[index % demoEmployees.length],
      services,
      servicesPerformed: services,
      credentialingEmail: issues.includes("missing_email") ? null : `credentialing@${name.toLowerCase().replace(/[^a-z]+/g, "")}.example`,
      email: issues.includes("invalid_email") ? "not-an-email" : issues.includes("missing_email") ? null : `hello@${name.toLowerCase().replace(/[^a-z]+/g, "")}.example`,
      businessPhone: index % 17 === 7 ? "" : `(${200 + index * 3}) 555-${String(1000 + index).slice(-4)}`,
      phone: index % 17 === 7 ? "" : `(${200 + index * 3}) 555-${String(1000 + index).slice(-4)}`,
      website: `${name.toLowerCase().replace(/[^a-z]+/g, "")}.example`,
      yearFounded: index % 17 === 7 ? null : 1998 + (index % 24),
      pocName: ["Jordan Lee", "Taylor Brooks", "Morgan Price", "Casey Nguyen", "Riley James", "Drew Patel"][index % 6],
      offersEmergencyServices: index % 4 !== 2,
      backgroundCheckLevel: index % 3 === 0 ? "Enhanced" : "Standard",
      statesServed: [state, demoLocations[(index + 5) % demoLocations.length][1]],
      glLimits: `$${index % 3 === 0 ? "5" : "2"},000,000`,
    };
    return {
      ...base,
      id,
      name,
      status,
      legalName: name,
      dba: String(values.dba),
      city,
      state,
      country: "United States",
      initialClient: client,
      email: typeof values.email === "string" ? values.email : null,
      phone: typeof values.phone === "string" ? values.phone : null,
      website: String(values.website),
      dataIssues: issues,
      services,
      values,
      updatedAt: new Date(demoNow - (index % 30) * 86400000).toISOString(),
      syncedAt: new Date(demoNow - (index % 8) * 3600000).toISOString(),
    };
  });
}

const demoColumns: ProfileColumn[] = [
  { key: "status", label: "Status", section: "Company", kind: "facet", sortable: true, filterable: true },
  { key: "location", label: "Location", section: "Business location", kind: "text", sortable: true, filterable: false },
  { key: "initialClient", label: "Initial client", section: "Onboarding", kind: "facet", sortable: true, filterable: true },
  { key: "employees", label: "Employees", section: "Company", kind: "facet", sortable: true, filterable: true },
  { key: "services", label: "Services", section: "Services", kind: "facet", sortable: false, filterable: true },
  { key: "credentialingEmail", label: "Credentialing email", section: "Credentialing", kind: "text", sortable: true, filterable: true },
  { key: "businessPhone", label: "Business phone", section: "Company", kind: "text", sortable: false, filterable: false },
  { key: "website", label: "Website", section: "Company", kind: "text", sortable: true, filterable: true },
  { key: "yearFounded", label: "Year founded", section: "Company", kind: "number", sortable: true, filterable: true },
  { key: "dataIssues", label: "Data issues", section: "Data quality", kind: "facet", sortable: false, filterable: true },
];

function demoFacet(values: string[]): { value: string; count: number }[] {
  return [...new Set(values)].map((value) => ({ value, count: values.filter((item) => item === value).length }));
}

function demoFilterOptions(profiles: ProfileDetail[]): ProfileFilterOptions {
  const values = profiles.map((profile) => profile.values);
  const allIssues = profiles.flatMap((profile) => profile.dataIssues);
  return {
    total: profiles.length,
    totalRows: profiles.length * 8,
    status: demoFacet(profiles.flatMap((profile) => (profile.status ? [profile.status] : []))),
    state: demoFacet(profiles.flatMap((profile) => (profile.state ? [profile.state] : []))),
    initialClient: demoFacet(profiles.flatMap((profile) => (profile.initialClient ? [profile.initialClient] : []))),
    country: demoFacet(profiles.flatMap((profile) => (profile.country ? [profile.country] : []))),
    employees: demoFacet(values.flatMap((value) => (typeof value.employees === "string" ? [value.employees] : []))),
    services: demoFacet(profiles.flatMap((profile) => profile.services)),
    dataIssues: demoFacet(allIssues),
  };
}

function demoRows(query: ProfileQuery): Page<ProfileRow> {
  let profiles = demoProfileList();
  const search = query.filters.search?.trim().toLowerCase();
  if (search) {
    profiles = profiles.filter((profile) =>
      [profile.name, profile.city, profile.state, profile.initialClient, profile.email, profile.phone, profile.website, ...profile.services]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search)),
    );
  }
  const matches = (selected: string[], value: string | null) => selected.length === 0 || (value !== null && selected.includes(value));
  profiles = profiles.filter((profile) =>
    matches(query.filters.status, profile.status) &&
    matches(query.filters.state, profile.state) &&
    matches(query.filters.initialClient, profile.initialClient) &&
    matches(query.filters.employees, typeof profile.values.employees === "string" ? profile.values.employees : null) &&
    (query.filters.services.length === 0 || query.filters.services.some((service) => profile.services.includes(service))) &&
    (query.filters.dataIssues.length === 0 ||
      query.filters.dataIssues.includes("any") && profile.dataIssues.length > 0 ||
      query.filters.dataIssues.includes("none") && profile.dataIssues.length === 0 ||
      query.filters.dataIssues.some((issue) => profile.dataIssues.includes(issue as never))),
  );
  if (query.sort) {
    profiles.sort((left, right) => {
      const a = String(left.values[query.sort!.id] ?? left[query.sort!.id as keyof ProfileDetail] ?? "");
      const b = String(right.values[query.sort!.id] ?? right[query.sort!.id as keyof ProfileDetail] ?? "");
      const compared = a.localeCompare(b);
      return query.sort!.desc ? -compared : compared;
    });
  }
  const total = profiles.length;
  const start = (query.page - 1) * query.pageSize;
  const rows = profiles.slice(start, start + query.pageSize).map((profile): ProfileRow => ({
    id: profile.id,
    name: profile.name,
    services: profile.services,
    dataIssues: profile.dataIssues,
    owners: profile.personnel.map((person) => person.name).filter((name): name is string => Boolean(name)),
    values: Object.fromEntries(
      Object.entries(profile.values).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join("; ") : value === null ? null : String(value),
      ]),
    ),
  }));
  return { rows, total, page: query.page, pageSize: query.pageSize };
}

/** One page of profiles. In demo mode this uses the local profile dataset; otherwise the API. */
export async function getProfiles(query: ProfileQuery): Promise<Page<ProfileRow> | null> {
  "use cache";
  if (DEMO_MODE) return demoRows(query);
  cacheLife(PAGE_LIFE);
  cacheTag("profiles");
  try {
    const { data, meta } = await profilesApi.list(query);
    return { rows: data, total: meta.total, page: meta.page, pageSize: meta.pageSize };
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) return null;
    throw error;
  }
}

export async function getProfile(id: string): Promise<ProfileDetail | null> {
  "use cache";
  if (DEMO_MODE) return demoProfileList().find((profile) => profile.id === id) ?? null;
  cacheLife(PAGE_LIFE);
  cacheTag("profiles");
  try {
    return await profilesApi.get(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** A profile's name for the page title. The read is cached, so the session is confirmed first: an ended one learns nothing. */
export async function getProfileTitle(id: string): Promise<string> {
  if (DEMO_MODE) return demoProfileList().find((profile) => profile.id === id)?.name ?? "Profile";
  // An unreachable API leaves the plain title (the page reports it); a missing or ended session still redirects.
  const user = await getCurrentUser().catch((error: unknown) => (error instanceof ApiError ? null : Promise.reject(error)));
  const profile = user ? await getProfile(id).catch(() => null) : null;
  return profile?.name ?? "Profile";
}

export async function getProfileFilterOptions(): Promise<ProfileFilterOptions> {
  "use cache";
  if (DEMO_MODE) return demoFilterOptions(demoProfileList());
  cacheLife(REFERENCE_LIFE);
  cacheTag("profiles");
  return profilesApi.filterOptions();
}

/** Every column the table can show and filter on. */
export async function getProfileColumns(): Promise<ProfileColumn[]> {
  "use cache";
  if (DEMO_MODE) return demoColumns;
  cacheLife(REFERENCE_LIFE);
  cacheTag("profiles");
  return profilesApi.columns();
}

export async function getProfileColumnOptions(key: string, search?: string): Promise<ColumnOptions> {
  "use cache";
  if (DEMO_MODE) {
    const all = demoProfileList();
    const values = all.flatMap((profile) => {
      const value = profile.values[key];
      return Array.isArray(value) ? value : typeof value === "string" && value ? [value] : [];
    });
    const lowered = search?.trim().toLowerCase();
    const filtered = lowered ? values.filter((value) => value.toLowerCase().includes(lowered)) : values;
    return { options: demoFacet(filtered), empty: all.length - filtered.length };
  }
  cacheLife(REFERENCE_LIFE);
  cacheTag("profiles");
  return profilesApi.columnOptions(key, search);
}

/** Used after a failed load to tell "backend is down" apart from other errors. */
export const isProfileServiceUp = DEMO_MODE ? async () => true : isApiHealthy;

/** Overview counts: all profiles, how many have a data issue, and the count per issue. */
export async function getProfileStats() {
  // Request time only, so a build never depends on the API being awake.
  await connection();
  const [options, flagged] = await Promise.all([
    getProfileFilterOptions(),
    getProfiles({ page: 1, pageSize: 1, sort: null, columns: ["name"], filters: { ...NO_FILTERS, dataIssues: ["any"] } }),
  ]);
  const byIssue = Object.fromEntries(options.dataIssues.map(({ value, count }) => [value, count]));
  return { total: options.total, flagged: flagged?.total ?? 0, byIssue };
}

const NO_FILTERS: ProfileListParams["filters"] = { status: [], state: [], initialClient: [], country: [], employees: [], services: [], dataIssues: [] };
