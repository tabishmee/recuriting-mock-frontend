import type {
  Campaign,
  CampaignStatus,
  CurrentUser,
  DripSequence,
  EmailTemplate,
  FieldDefinition,
  FilterPreset,
  ProfileDetail,
  QuestionSet,
  Run,
  SearchBox,
  SyncRun,
  User,
  UserEvent,
} from "@/lib/types";
import type { CampaignInsightsData, MatchRow } from "@/lib/schemas/campaign-api";
import type { MatchSummary } from "@/lib/matching/types";
import type { z } from "zod";
import type { emailBatchSchema } from "@/lib/schemas/email-api";

const now = Date.now();
const ago = (days: number, hours = 0) => new Date(now - (days * 24 + hours) * 60 * 60 * 1000).toISOString();
const day = (days: number) => ago(days).slice(0, 10);

export const demoUsers: User[] = [
  {
    id: "usr-ava",
    name: "Ava Morgan",
    email: "ava.morgan@example.com",
    role: "admin",
    status: "active",
    avatarColor: "indigo",
    lastActiveAt: ago(0, 0),
    lastSignInAt: ago(0, 2),
    invitedAt: null,
    invitedBy: null,
    inviteExpiresAt: null,
    passwordSetAt: ago(180),
    usesDefaultPassword: false,
    revokedAt: null,
    revokedBy: null,
    createdAt: ago(240),
  },
  {
    id: "usr-noah",
    name: "Noah Bennett",
    email: "noah.bennett@example.com",
    role: "recruiter",
    status: "active",
    avatarColor: "blue",
    lastActiveAt: ago(0, 4),
    lastSignInAt: ago(1),
    invitedAt: null,
    invitedBy: "Ava Morgan",
    inviteExpiresAt: null,
    passwordSetAt: ago(90),
    usesDefaultPassword: false,
    revokedAt: null,
    revokedBy: null,
    createdAt: ago(120),
  },
  {
    id: "usr-mia",
    name: "Mia Chen",
    email: "mia.chen@example.com",
    role: "recruiter",
    status: "active",
    avatarColor: "teal",
    lastActiveAt: ago(1),
    lastSignInAt: ago(2),
    invitedAt: null,
    invitedBy: "Ava Morgan",
    inviteExpiresAt: null,
    passwordSetAt: ago(60),
    usesDefaultPassword: false,
    revokedAt: null,
    revokedBy: null,
    createdAt: ago(88),
  },
  {
    id: "usr-eli",
    name: "Eli Foster",
    email: "eli.foster@example.com",
    role: "viewer",
    status: "active",
    avatarColor: "amber",
    lastActiveAt: ago(3),
    lastSignInAt: ago(3),
    invitedAt: null,
    invitedBy: "Ava Morgan",
    inviteExpiresAt: null,
    passwordSetAt: ago(45),
    usesDefaultPassword: false,
    revokedAt: null,
    revokedBy: null,
    createdAt: ago(56),
  },
  {
    id: "usr-sam",
    name: "Sam Rivera",
    email: "sam.rivera@example.com",
    role: "recruiter",
    status: "invited",
    avatarColor: "rose",
    lastActiveAt: null,
    lastSignInAt: null,
    invitedAt: ago(1),
    invitedBy: "Ava Morgan",
    inviteExpiresAt: ago(-6),
    passwordSetAt: null,
    usesDefaultPassword: false,
    revokedAt: null,
    revokedBy: null,
    createdAt: ago(1),
  },
];

export const demoCurrentUser: CurrentUser = { ...demoUsers[0], sessionVersion: 1 };

const profileSeeds = [
  { id: "pro-001", name: "Northstar Restoration Group", city: "Austin", state: "TX", status: "Active", client: "Lone Star Mutual", services: ["Water Mitigation", "Fire & Smoke", "GC"], employees: "51-100", email: "partners@northstarrestore.example", phone: "(512) 555-0142", issues: [] as ProfileDetail["dataIssues"], owners: ["Ava Morgan"], founded: "2008", website: "northstarrestore.example", contact: "Jordan Lee" },
  { id: "pro-002", name: "Blue Ridge Roofing Co.", city: "Charlotte", state: "NC", status: "Active", client: "Piedmont Assurance", services: ["Roofing", "GC"], employees: "11-50", email: "hello@blueridgeroof.example", phone: "(704) 555-0188", issues: ["expired_cpl"] as ProfileDetail["dataIssues"], owners: ["Noah Bennett"], founded: "2014", website: "blueridgeroof.example", contact: "Taylor Brooks" },
  { id: "pro-003", name: "Cedar & Stone Builders", city: "Denver", state: "CO", status: "Active", client: "Frontier Home", services: ["GC", "Water Mitigation"], employees: "11-50", email: "ops@cedarstone.example", phone: "(303) 555-0164", issues: ["missing_phone"] as ProfileDetail["dataIssues"], owners: ["Mia Chen"], founded: "2011", website: "cedarstone.example", contact: "Morgan Price" },
  { id: "pro-004", name: "Harborlight Property Response", city: "Tampa", state: "FL", status: "Pending", client: "Coastal Shield", services: ["Water Mitigation", "Mold", "Boardup & Tarping"], employees: "101-500", email: "dispatch@harborlight.example", phone: "(813) 555-0127", issues: [] as ProfileDetail["dataIssues"], owners: ["Ava Morgan", "Mia Chen"], founded: "2003", website: "harborlight.example", contact: "Casey Nguyen" },
  { id: "pro-005", name: "Summit Contents & Care", city: "Phoenix", state: "AZ", status: "Active", client: "Desert Peak", services: ["Contents", "Fire & Smoke"], employees: "11-50", email: "team@summitcontents.example", phone: "(602) 555-0191", issues: ["missing_year_founded"] as ProfileDetail["dataIssues"], owners: ["Noah Bennett"], founded: "", website: "summitcontents.example", contact: "Riley James" },
  { id: "pro-006", name: "Evergreen Mitigation Partners", city: "Portland", state: "OR", status: "Active", client: "Cascade Preferred", services: ["Water Mitigation", "Mold", "Plumbing"], employees: "51-100", email: "network@evergreenmitigation.example", phone: "(503) 555-0135", issues: [] as ProfileDetail["dataIssues"], owners: ["Mia Chen"], founded: "2017", website: "evergreenmitigation.example", contact: "Drew Patel" },
  { id: "pro-007", name: "Ironwood Emergency Services", city: "Nashville", state: "TN", status: "Review", client: "Volunteer Mutual", services: ["Boardup & Tarping", "Tree Removal", "GC"], employees: "11-50", email: "", phone: "(615) 555-0173", issues: ["missing_email", "flagged_values"] as ProfileDetail["dataIssues"], owners: ["Ava Morgan"], founded: "2006", website: "ironwoodresponse.example", contact: "Alex Carter" },
  { id: "pro-008", name: "Lakeside Recovery Network", city: "Chicago", state: "IL", status: "Active", client: "Midwest Home", services: ["Water Mitigation", "Fire & Smoke", "Contents"], employees: "101-500", email: "intake@lakesiderecovery.example", phone: "(312) 555-0159", issues: [] as ProfileDetail["dataIssues"], owners: ["Noah Bennett", "Mia Chen"], founded: "1998", website: "lakesiderecovery.example", contact: "Jamie Kim" },
  { id: "pro-009", name: "Redwood Commercial Builders", city: "Sacramento", state: "CA", status: "Active", client: "Pacific Crest", services: ["GC", "Roofing"], employees: "51-100", email: "vendor@redwoodbuilders.example", phone: "(916) 555-0104", issues: ["invalid_email"] as ProfileDetail["dataIssues"], owners: ["Mia Chen"], founded: "2012", website: "redwoodbuilders.example", contact: "Robin Diaz" },
  { id: "pro-010", name: "Pioneer Plumbing & Restoration", city: "Kansas City", state: "MO", status: "Active", client: "Heartland Cover", services: ["Plumbing", "Water Mitigation"], employees: "11-50", email: "service@pioneerrestore.example", phone: "(816) 555-0118", issues: [] as ProfileDetail["dataIssues"], owners: ["Noah Bennett"], founded: "2001", website: "pioneerrestore.example", contact: "Cameron Wells" },
  { id: "pro-011", name: "Silverline Claims Contractors", city: "Atlanta", state: "GA", status: "Pending", client: "Peachtree Partners", services: ["GC", "Roofing", "Water Mitigation"], employees: "51-100", email: "hello@silverlineclaims.example", phone: "(404) 555-0198", issues: ["missing_state"] as ProfileDetail["dataIssues"], owners: ["Ava Morgan"], founded: "2010", website: "silverlineclaims.example", contact: "Avery Hall" },
  { id: "pro-012", name: "Canyon State Cleanup", city: "Las Vegas", state: "NV", status: "Active", client: "Desert Peak", services: ["Mold", "Water Mitigation", "Fire & Smoke"], employees: "11-50", email: "office@canyoncleanup.example", phone: "(702) 555-0160", issues: ["expired_cpl", "missing_phone"] as ProfileDetail["dataIssues"], owners: ["Mia Chen"], founded: "2016", website: "canyoncleanup.example", contact: "Quinn Ellis" },
];

export const demoProfiles: ProfileDetail[] = profileSeeds.map((seed, index) => {
  const values: ProfileDetail["values"] = {
    name: seed.name,
    status: seed.status,
    legalName: seed.name,
    dba: seed.name,
    city: seed.city,
    state: seed.state,
    zip: String(73301 + index * 137),
    address: `${100 + index * 17} ${["Congress Ave", "Market Street", "Pine Road"][index % 3]}`,
    country: "United States",
    location: `${seed.city}, ${seed.state}`,
    initialClient: seed.client,
    activeClients: seed.client,
    employees: seed.employees,
    services: seed.services,
    servicesPerformed: seed.services,
    credentialingEmail: seed.email || null,
    email: seed.email || null,
    businessPhone: seed.phone,
    phone: seed.phone,
    website: seed.website,
    yearFounded: seed.founded ? Number(seed.founded) : null,
    pocName: seed.contact,
    offersEmergencyServices: index % 3 !== 1,
    backgroundCheckLevel: index % 2 ? "Standard" : "Enhanced",
    statesServed: [seed.state, ["TX", "FL", "NC", "CO"][index % 4]],
    programsOptedIn: ["Preferred Contractor Network"],
    certificationTypes: index % 2 ? ["IICRC"] : ["IICRC", "OSHA 30"],
    licenseTypes: ["General Contractor"],
    glLimits: "$2,000,000",
    cplExpiresOn: day(index % 3 === 1 ? -12 : 120),
  };
  const flagged = seed.issues.map((issue) => ({
    field: issue,
    label: issue.replaceAll("_", " "),
    raw: issue === "expired_cpl" ? day(-12) : "",
    problem: `Review ${issue.replaceAll("_", " ")} before outreach.`,
  }));
  return {
    id: seed.id,
    name: seed.name,
    status: seed.status,
    legalName: seed.name,
    dba: seed.name,
    city: seed.city,
    state: seed.state,
    country: "United States",
    initialClient: seed.client,
    email: seed.email || null,
    phone: seed.phone,
    website: seed.website,
    dataIssues: seed.issues,
    services: seed.services,
    values,
    sections: [
      { title: "Company information", fields: [{ key: "legalName", label: "Legal company name", type: "text" }, { key: "dba", label: "Doing business as", type: "text" }, { key: "yearFounded", label: "Year founded", type: "number" }] },
      { title: "Business location", fields: [{ key: "address", label: "Business address", type: "text" }, { key: "city", label: "City", type: "text" }, { key: "state", label: "State", type: "text" }] },
      { title: "Services", fields: [{ key: "services", label: "Services performed", type: "multi" }, { key: "offersEmergencyServices", label: "Emergency services", type: "boolean" }] },
      { title: "Credentialing", fields: [{ key: "credentialingEmail", label: "Credentialing email", type: "text" }, { key: "backgroundCheckLevel", label: "Background check level", type: "text" }] },
    ],
    flagged,
    counts: { personnel: index % 3 + 1, licenses: index % 2 + 1, certifications: 1, clientSections: 1, coiRequests: index % 2, icuUploads: index % 2 },
    personnel: [{
      id: `${seed.id}-person`,
      copies: 1,
      flagged: [],
      name: seed.contact,
      firstName: seed.contact.split(" ")[0],
      lastName: seed.contact.split(" ").slice(1).join(" "),
      email: ` ${seed.contact.toLowerCase().replaceAll(" ", ".")}@${seed.website}`,
      phone: seed.phone,
      role: "Primary contact",
      bgcCompany: "ClearPath Screening",
      bgcStatus: "Complete",
      bgcResults: "Clear",
      bgcAdjudicationCode: null,
      bgcPackages: ["Standard"],
      bgcOrderedOn: day(-70),
      bgcCompletedOn: day(-68),
      bgcExpiresOn: day(297),
    }],
    licenses: [{
      id: `${seed.id}-license`,
      copies: 1,
      flagged: [],
      licenseType: "General Contractor",
      state: seed.state,
      status: index % 3 === 1 ? "Expiring soon" : "Active",
      licenseNumber: `GC-${seed.state}-${2400 + index}`,
      holderName: seed.name,
      servicesCovered: seed.services.slice(0, 2),
      expiresOn: day(index % 3 === 1 ? 18 : 230),
      verifiedOn: day(-12),
      uploadedOn: day(-35),
      uploadFile: "contractor-license.pdf",
      verificationUrl: null,
      notes: null,
    }],
    certifications: [{
      id: `${seed.id}-cert`,
      copies: 1,
      flagged: [],
      certType: "IICRC Firm Certification",
      issuingEntity: "IICRC",
      compliance: "Compliant",
      status: "Verified",
      certNumber: `IICRC-${10000 + index}`,
      holderName: seed.name,
      expiresOn: day(180),
      verifiedOn: day(-20),
      uploadFile: "iicrc-certificate.pdf",
      verificationFile: null,
      verificationUrl: null,
      notes: null,
    }],
    clientSections: [{
      id: `${seed.id}-program`,
      copies: 1,
      flagged: [],
      program: seed.client,
      prequalManaged: true,
      uniqueId: `VND-${1000 + index}`,
      complianceStatus: seed.issues.length ? "Needs review" : "Compliant",
      complianceIssues: seed.issues.map((issue) => issue.replaceAll("_", " ")),
      complianceIssueCount: seed.issues.length,
      serviceCategories: seed.services,
      vendorType: "Restoration contractor",
      pocName: seed.contact,
      pocEmail: seed.email || null,
      pocPhone: seed.phone,
      altPocName: null,
      altPocEmail: null,
      altPocPhone: null,
    }],
    fortifiedPersonnel: [],
    coiRequests: [],
    icuUploads: [],
    updatedAt: ago(index, 4),
    syncedAt: ago(index % 2, index * 2),
  };
});

export const demoFields: FieldDefinition[] = [
  { key: "state", label: "State", section: "Business location", type: "enum", options: ["AZ", "CA", "CO", "FL", "GA", "IL", "MO", "NC", "NV", "OR", "TN", "TX"], filterable: true },
  { key: "services", label: "Services performed", section: "Services", type: "multi", options: ["GC", "Water Mitigation", "Roofing", "Boardup & Tarping", "Contents", "Fire & Smoke", "Mold", "Plumbing", "Tree Removal"], filterable: true },
  { key: "employees", label: "Number of employees", section: "Company information", type: "enum", options: ["1-10", "11-50", "51-100", "101-500"], filterable: true },
  { key: "initialClient", label: "Initial client", section: "Onboarding", type: "enum", options: [...new Set(profileSeeds.map((profile) => profile.client))], filterable: true },
  { key: "yearFounded", label: "Year founded", section: "Company information", type: "number", filterable: true },
  { key: "offersEmergencyServices", label: "Emergency services", section: "Services", type: "boolean", filterable: true },
  { key: "backgroundCheckLevel", label: "Background check level", section: "Compliance", type: "enum", options: ["Standard", "Enhanced"], filterable: true },
  { key: "credentialingEmail", label: "Credentialing email", section: "Credentialing", type: "text", filterable: true },
];

const criteriaFor = (state: string, service: string) => ({
  id: "root",
  kind: "group" as const,
  combinator: "and" as const,
  children: [
    { id: "rule-state", kind: "rule" as const, source: { type: "field" as const, fieldKey: "state" }, operator: "is_any_of" as const, value: { kind: "list" as const, values: [state] }, importance: "required" as const },
    { id: "rule-service", kind: "rule" as const, source: { type: "field" as const, fieldKey: "services" }, operator: "is_any_of" as const, value: { kind: "list" as const, values: [service] }, importance: "preferred" as const },
  ],
});

const campaignSeed = [
  { id: "cmp-hurricane", name: "Hurricane season response network", type: "recruiting" as const, status: "active" as const, ownerId: "usr-ava", state: "FL", service: "Water Mitigation", targetCount: 40, created: 24, lastRun: 1 },
  { id: "cmp-roofing", name: "Carolinas roofing partners", type: "client_requirement_search" as const, status: "active" as const, ownerId: "usr-noah", state: "NC", service: "Roofing", targetCount: 25, created: 16, lastRun: 2 },
  { id: "cmp-compliance", name: "Q4 compliance document refresh", type: "compliance_outreach" as const, status: "paused" as const, ownerId: "usr-mia", state: "TX", service: "GC", targetCount: 60, created: 35, lastRun: 6 },
  { id: "cmp-colorado", name: "Colorado winter readiness", type: "onboarding_matching" as const, status: "completed" as const, ownerId: "usr-noah", state: "CO", service: "Water Mitigation", targetCount: 18, created: 48, lastRun: 12 },
];

export const demoCampaigns: Campaign[] = campaignSeed.map((seed) => ({
  id: seed.id,
  name: seed.name,
  type: seed.type,
  ownerId: seed.ownerId,
  startDate: day(seed.created - 1),
  endDate: day(seed.created - 1 - 45),
  targetCount: seed.targetCount,
  strongThreshold: null,
  description: `Find qualified ${seed.service.toLowerCase()} partners in ${seed.state} and support the recruiting team with timely, relevant outreach.`,
  templateId: "tpl-introduction",
  dripSequenceId: "seq-three-touch",
  includeMissingFields: false,
  excludeRecruited: { mode: "off", campaignIds: [] },
  criteria: criteriaFor(seed.state, seed.service),
  status: seed.status,
  createdAt: ago(seed.created),
  updatedAt: ago(seed.lastRun),
  lastRunAt: ago(seed.lastRun),
}));

export type DemoMatchSummary = MatchSummary;
export type DemoCampaignListItem = Pick<
  Campaign,
  "id" | "name" | "type" | "status" | "ownerId" | "createdAt" | "lastRunAt" | "targetCount"
> & { ownerName: string; counts: MatchSummary };

export const demoSearchBoxes: SearchBox[] = [
  { id: "sb-emergency", name: "Emergency response capability", description: "Search service notes and coverage for rapid-response providers.", terms: ["24/7", "emergency response", "rapid deployment"], fields: ["services", "backgroundCheckLevel"], updatedAt: ago(7) },
  { id: "sb-roofing", name: "Roofing credentials", description: "Find roofing contractors with relevant license and certification details.", terms: ["roofing", "shingle", "wind mitigation"], fields: ["services", "licenseTypes", "certificationTypes"], updatedAt: ago(14) },
];

export const demoPresets: FilterPreset[] = [
  { id: "pre-water", name: "Water mitigation — active providers", description: "A reliable starting point for regional water response campaigns.", criteria: criteriaFor("FL", "Water Mitigation"), createdBy: "usr-ava", createdAt: ago(40), updatedAt: ago(5) },
  { id: "pre-roof", name: "Licensed roofing partners", description: "Find active roofing providers for client requirement searches.", criteria: criteriaFor("NC", "Roofing"), createdBy: "usr-noah", createdAt: ago(32), updatedAt: ago(9) },
  { id: "pre-gc", name: "General contractors — Texas", description: "General contractors with a Texas service footprint.", criteria: criteriaFor("TX", "GC"), createdBy: "usr-mia", createdAt: ago(21), updatedAt: ago(3) },
];

export const demoTemplates: EmailTemplate[] = [
  { id: "tpl-introduction", name: "Partner network introduction", campaignType: "recruiting", subject: "An opportunity to join our contractor network", bodyHtml: "<p>Hi {{poc_name}},</p><p>We are expanding our trusted contractor network in {{state}} and would love to learn more about {{company_name}}.</p><p>Would you be open to a short conversation?</p><p>Best,<br>{{sender_name}}</p>", includeResponseButtons: true, interestedQuestionSetId: "qs-capacity", updatedAt: ago(8) },
  { id: "tpl-compliance", name: "Compliance document reminder", campaignType: "compliance_outreach", subject: "A quick update to your contractor profile", bodyHtml: "<p>Hi {{poc_name}},</p><p>We are refreshing our records for {{company_name}}. Please review your insurance and credentials when you have a moment.</p><p>Thank you,<br>{{sender_name}}</p>", includeResponseButtons: true, interestedQuestionSetId: null, updatedAt: ago(12) },
  { id: "tpl-client-match", name: "New client opportunity", campaignType: "client_requirement_search", subject: "A new opportunity in {{state}}", bodyHtml: "<p>Hi {{poc_name}},</p><p>Your services look like a great fit for a new opportunity in {{state}}.</p><p>Are you interested in learning more?</p><p>{{sender_name}}</p>", includeResponseButtons: true, interestedQuestionSetId: "qs-capacity", updatedAt: ago(3) },
];

export const demoQuestionSets: QuestionSet[] = [
  { id: "qs-capacity", name: "Availability & coverage", description: "A few quick questions to understand current capacity.", questions: [{ id: "q-capacity", prompt: "Are you accepting new work this month?", answerType: "yes_no", options: [], required: true, condition: null }, { id: "q-counties", prompt: "Which nearby counties can your team cover?", answerType: "short_text", options: [], required: false, condition: null }], updatedAt: ago(10) },
  { id: "qs-services", name: "Services & response time", description: "Confirm the services and response times available.", questions: [{ id: "q-services", prompt: "Which services can your team provide?", answerType: "multi_choice", options: ["Water mitigation", "Roofing", "General contracting"], required: true, condition: null }, { id: "q-response", prompt: "Typical mobilization time in hours", answerType: "number", options: [], required: true, condition: null }], updatedAt: ago(16) },
];

export const demoSequences: DripSequence[] = [
  { id: "seq-three-touch", name: "Three-touch partner introduction", steps: [{ id: "step-1", label: "Introduction", delayDays: 0, templateId: "tpl-introduction" }, { id: "step-2", label: "Friendly follow-up", delayDays: 4, templateId: "tpl-client-match" }, { id: "step-3", label: "Final check-in", delayDays: 7, templateId: "tpl-introduction" }], updatedAt: ago(11) },
  { id: "seq-compliance", name: "Compliance reminder sequence", steps: [{ id: "step-c1", label: "Document reminder", delayDays: 0, templateId: "tpl-compliance" }, { id: "step-c2", label: "Last reminder", delayDays: 6, templateId: "tpl-compliance" }], updatedAt: ago(18) },
];

export const demoSettings = {
  strongMatchThreshold: 80,
  defaultCampaignType: "recruiting" as const,
  senderName: "Ava Morgan",
  senderAddress: "partners@example.com",
};

export const demoRuns: Run[] = [
  { id: "run-sync-001", type: "sync", campaignId: null, startedAt: ago(0, 3), durationMs: 42_000, processed: 1842, added: 12, updated: 146, flagged: 8, errors: 0, status: "succeeded", triggeredBy: "Scheduled sync", recordErrors: [] },
  { id: "run-match-001", type: "matching", campaignId: "cmp-hurricane", startedAt: ago(1, 2), durationMs: 18_000, processed: 12, added: 0, updated: 8, flagged: 2, errors: 0, status: "succeeded", triggeredBy: "Ava Morgan", recordErrors: [] },
  { id: "run-sync-002", type: "sync", campaignId: null, startedAt: ago(1, 4), durationMs: 58_000, processed: 1824, added: 4, updated: 91, flagged: 11, errors: 0, status: "succeeded", triggeredBy: "Scheduled sync", recordErrors: [] },
  { id: "run-match-002", type: "matching", campaignId: "cmp-roofing", startedAt: ago(2, 1), durationMs: 13_000, processed: 12, added: 0, updated: 7, flagged: 1, errors: 0, status: "succeeded", triggeredBy: "Noah Bennett", recordErrors: [] },
  { id: "run-sync-003", type: "sync", campaignId: null, startedAt: ago(2, 4), durationMs: 51_000, processed: 1798, added: 8, updated: 74, flagged: 9, errors: 0, status: "succeeded", triggeredBy: "Scheduled sync", recordErrors: [] },
  { id: "run-sync-004", type: "sync", campaignId: null, startedAt: ago(3, 4), durationMs: 63_000, processed: 1790, added: 5, updated: 103, flagged: 12, errors: 0, status: "succeeded", triggeredBy: "Scheduled sync", recordErrors: [] },
  { id: "run-sync-005", type: "sync", campaignId: null, startedAt: ago(4, 4), durationMs: 49_000, processed: 1785, added: 2, updated: 68, flagged: 10, errors: 0, status: "succeeded", triggeredBy: "Scheduled sync", recordErrors: [] },
];

export const demoSyncRuns: SyncRun[] = demoRuns.filter((run) => run.type === "sync").map((run, index) => ({
  id: run.id,
  status: "succeeded",
  trigger: "schedule",
  triggeredBy: run.triggeredBy,
  mode: "sync",
  phase: null,
  startedAt: run.startedAt,
  finishedAt: new Date(new Date(run.startedAt).getTime() + run.durationMs).toISOString(),
  durationMs: run.durationMs,
  fetched: run.processed,
  created: run.added,
  updated: run.updated,
  unchanged: run.processed - run.added - run.updated,
  duplicates: index % 2,
  missingFromSource: 0,
  deleted: 0,
  invalidValues: run.flagged,
  error: null,
  details: null,
}));

export const demoActivity: UserEvent[] = [
  { id: "evt-1", at: ago(0, 2), action: "Signed in", actorName: "Ava Morgan", detail: null, ip: null },
  { id: "evt-2", at: ago(1, 2), action: "Ran matching", actorName: "Ava Morgan", detail: { campaign: "Hurricane season response network" }, ip: null },
  { id: "evt-3", at: ago(2, 4), action: "Updated campaign", actorName: "Noah Bennett", detail: { campaign: "Carolinas roofing partners" }, ip: null },
];

export const demoStore = {
  users: demoUsers,
  profiles: demoProfiles,
  campaigns: demoCampaigns,
  presets: demoPresets,
  searchBoxes: demoSearchBoxes,
  templates: demoTemplates,
  questionSets: demoQuestionSets,
  sequences: demoSequences,
  settings: demoSettings,
  runs: demoRuns,
  syncRuns: demoSyncRuns,
  activity: demoActivity,
  fields: demoFields,
  overrides: new Map<string, { status: "strong" | "possible" | "ncq"; by: string; at: string }>(),
  emailPaused: new Map<string, boolean>(),
  emailBatches: new Map<string, z.infer<typeof emailBatchSchema>[]>(),
  schedule: {
    enabled: true,
    frequency: "daily" as const,
    time: "06:00",
    weekday: 1,
    timezone: "America/New_York",
    nextRunAt: new Date(now + 12 * 60 * 60 * 1000).toISOString(),
    lastTriggeredAt: ago(0, 3),
    updatedBy: "Ava Morgan",
    updatedAt: ago(8),
  },
};

export function summaryForCampaign(campaignId: string): MatchSummary {
  const base = demoProfiles.length;
  const seed = campaignSeed.findIndex((campaign) => campaign.id === campaignId);
  const strong = 4 + ((seed + 1) % 3);
  const possible = 3 + (seed % 2);
  const ncq = base - strong - possible;
  return { total: base, strong, possible, ncq, review: 2 + (seed % 2), requiredPass: strong + possible + 1, excluded: seed % 2 };
}

function rowForCampaign(campaign: Campaign, index: number): MatchRow {
  const profile = demoProfiles[index % demoProfiles.length];
  const statusList = ["strong", "possible", "ncq"] as const;
  const status = statusList[(index + campaignSeed.findIndex((item) => item.id === campaign.id)) % statusList.length];
  const override = demoStore.overrides.get(`${campaign.id}:${profile.id}`) ?? null;
  return {
    profileId: profile.id,
    company: profile.name,
    state: profile.state,
    email: profile.email,
    hasUsableEmail: Boolean(profile.email),
    status: override?.status ?? status,
    computedStatus: status,
    override,
    needsReview: profile.dataIssues.length > 0 && index % 2 === 0,
    excludedBy: [],
    requiredMet: status === "strong" ? 1 : 0,
    requiredTotal: 1,
    preferredPct: status === "strong" ? 100 : status === "possible" ? 50 : 0,
    preferredTotal: 1,
    preferredAssumed: 0,
    flags: profile.dataIssues,
    outcomes: { "rule-state": "pass", "rule-service": status === "strong" ? "pass" : status === "possible" ? "missing" : "fail" },
  };
}

export function rowsForCampaign(campaign: Campaign): MatchRow[] {
  return demoProfiles.map((_, index) => rowForCampaign(campaign, index));
}

export function insightsForCampaign(campaign: Campaign): CampaignInsightsData {
  const summary = summaryForCampaign(campaign.id);
  return {
    summary,
    eligible: summary.strong + summary.possible,
    contactable: demoProfiles.filter((profile) => profile.email).length,
    manualOverrides: [...demoStore.overrides.keys()].filter((key) => key.startsWith(`${campaign.id}:`)).length,
    states: [
      { state: "TX", strong: 3, possible: 2 },
      { state: "FL", strong: 2, possible: 2 },
      { state: "NC", strong: 2, possible: 1 },
      { state: "CO", strong: 1, possible: 2 },
      { state: "AZ", strong: 1, possible: 1 },
    ],
    otherStates: 3,
    rules: campaign.criteria.children.flatMap((rule) => rule.kind === "rule" ? [{ ruleId: rule.id, pass: 8, fail: 2, missing: 2 }] : []),
    flags: [
      { issue: "missing_email", count: 1 },
      { issue: "expired_cpl", count: 2 },
      { issue: "missing_phone", count: 2 },
    ],
    preferredScores: [
      { label: "100%", count: summary.strong },
      { label: "50%", count: summary.possible },
      { label: "0%", count: summary.ncq },
    ],
  };
}

export function listCampaignItems(): DemoCampaignListItem[] {
  return demoStore.campaigns.map((campaign) => ({
    id: campaign.id,
    name: campaign.name,
    type: campaign.type,
    status: campaign.status,
    ownerId: campaign.ownerId,
    ownerName: demoStore.users.find((user) => user.id === campaign.ownerId)?.name ?? "Unassigned",
    createdAt: campaign.createdAt,
    lastRunAt: campaign.lastRunAt,
    targetCount: campaign.targetCount,
    counts: summaryForCampaign(campaign.id),
  }));
}

export function statusOfCampaign(campaignId: string): CampaignStatus | null {
  return demoStore.campaigns.find((campaign) => campaign.id === campaignId)?.status ?? null;
}

