import { describe, expect, it, vi } from "vitest";

// Repositories mark reads as request-time via next/server; outside Next it's a no-op.
vi.mock("next/server", () => ({ connection: async () => undefined }));

const { getProfiles } = await import("./profiles");
const { getCampaign, listCampaigns, saveCampaign, setResultOverride, updateCampaignStatus } = await import("./campaigns");
const { estimateMatching, getCampaignBoard, getCampaignResults } = await import("./campaign-results");
const { getFilterableFields, inviteUser, setFieldFilterable } = await import("./settings");
const { authenticate, changePassword, getCredentialState, issueTemporaryPassword } = await import("./auth");
const { DEFAULT_ADMIN } = await import("@/config/auth");

const noFilters = { state: [], profileStatus: [], initialClient: [], services: [], dataIssues: [] };

describe("profiles repository", () => {
  it("returns one page and the total, never the full table", async () => {
    const page = await getProfiles({ page: 2, pageSize: 50, filters: noFilters, sort: null });
    expect(page.rows).toHaveLength(50);
    expect(page.total).toBe(2000);
    expect(page.page).toBe(2);
  });

  it("applies structured filters and sorting", async () => {
    const page = await getProfiles({
      page: 1,
      pageSize: 50,
      filters: { ...noFilters, state: ["TX"], services: ["Roofing"] },
      sort: { id: "numberOfEmployees", desc: true },
    });
    expect(page.rows.every((row) => row.state === "TX")).toBe(true);
    const sizes = page.rows.flatMap((row) => (row.numberOfEmployees === null ? [] : [row.numberOfEmployees]));
    expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
  });
});

describe("campaign matching", () => {
  it("gives the live estimate and the results the same counts", async () => {
    const campaign = await getCampaign("cmp-tx-roofing");
    if (!campaign) throw new Error("seed campaign missing");
    const [estimate, results] = await Promise.all([
      estimateMatching({ ...campaign, campaignId: campaign.id }),
      getCampaignResults(campaign.id, { tab: "strong", page: 1, pageSize: 50, sort: null }),
    ]);
    expect(results?.summary).toEqual(estimate);
    expect(results?.total).toBe(estimate.strong);
    expect(results?.rows.every((row) => row.status === "strong")).toBe(true);
  });

  it("saves a draft and lists it", async () => {
    const source = await getCampaign("cmp-reactivate");
    if (!source) throw new Error("seed campaign missing");
    const saved = await saveCampaign(
      { ...source, name: "Copy of reactivation" },
      { intent: "draft", triggeredBy: "Test" },
    );
    expect(saved.status).toBe("draft");
    const list = await listCampaigns({ page: 1, pageSize: 50, filters: { type: [], status: ["draft"] }, sort: null });
    expect(list.rows.map((row) => row.id)).toContain(saved.id);
  });
});

describe("matching options", () => {
  it("leaves out profiles already in another active campaign's pool", async () => {
    // Seeded with "Exclude candidates in other campaigns" set to any active campaign.
    const campaign = await getCampaign("cmp-core-storm");
    if (!campaign) throw new Error("seed campaign missing");
    const results = await getCampaignResults(campaign.id, { tab: "all", page: 1, pageSize: 5000, sort: null });
    if (!results) throw new Error("expected results");
    const excluded = results.rows.filter((row) => row.excludedBy.length > 0);
    expect(excluded.length).toBeGreaterThan(0);
    expect(results.summary.excluded).toBe(excluded.length);
    expect(excluded.every((row) => row.status === "ncq" && !row.needsReview)).toBe(true);
    expect(excluded.every((row) => !row.excludedBy.some((ref) => ref.id === campaign.id))).toBe(true);

    const withoutExclusion = await estimateMatching({ ...campaign, excludeRecruited: { mode: "off", campaignIds: [] } });
    expect(withoutExclusion.excluded).toBe(0);
    expect(withoutExclusion.strong + withoutExclusion.possible).toBe(
      results.summary.strong + results.summary.possible + excluded.length,
    );
  });

  it("limits the exclusion to the campaigns selected", async () => {
    const campaign = await getCampaign("cmp-core-storm");
    if (!campaign) throw new Error("seed campaign missing");
    const any = await estimateMatching(campaign);
    const onlyLionsbridge = await estimateMatching({
      ...campaign,
      excludeRecruited: { mode: "selected", campaignIds: ["cmp-lionsbridge-compliance"] },
    });
    const onlyPaused = await estimateMatching({
      ...campaign,
      excludeRecruited: { mode: "selected", campaignIds: ["cmp-fl-water"] },
    });
    expect(onlyLionsbridge.excluded).toBeLessThanOrEqual(any.excluded);
    // A paused campaign isn't actively recruiting, so it excludes nobody.
    expect(onlyPaused.excluded).toBe(0);
  });

  it("moves more profiles to Strong Match when missing fields count as met", async () => {
    const campaign = await getCampaign("cmp-tx-roofing");
    if (!campaign) throw new Error("seed campaign missing");
    const strict = await estimateMatching(campaign);
    const lenient = await estimateMatching({ ...campaign, includeMissingFields: true });
    expect(lenient.strong).toBeGreaterThanOrEqual(strict.strong);
    expect(lenient.strong + lenient.possible).toBe(strict.strong + strict.possible);
  });
});

describe("manual status overrides", () => {
  it("moves a profile between statuses and back to the computed one", async () => {
    const campaignId = "cmp-tx-roofing";
    const before = await getCampaignResults(campaignId, { tab: "possible", page: 1, pageSize: 1, sort: null });
    const target = before?.rows[0];
    if (!before || !target) throw new Error("expected a possible match to override");

    await setResultOverride(campaignId, target.profileId, "strong", "Test");
    const after = await getCampaignResults(campaignId, { tab: "strong", page: 1, pageSize: 50, sort: null });
    expect(after?.summary.strong).toBe(before.summary.strong + 1);
    expect(after?.summary.possible).toBe(before.summary.possible - 1);
    const moved = after?.rows.find((row) => row.profileId === target.profileId);
    expect(moved?.override?.by).toBe("Test");
    expect(moved?.computedStatus).toBe("possible");

    await setResultOverride(campaignId, target.profileId, null, "Test");
    const reset = await getCampaignResults(campaignId, { tab: "all", page: 1, pageSize: 1, sort: null });
    expect(reset?.summary).toEqual(before.summary);
  });

  it("builds a board with every status column capped per column", async () => {
    const columns = await getCampaignBoard("cmp-reactivate", 5);
    expect(columns?.map((column) => column.status)).toEqual(["strong", "possible", "ncq"]);
    expect(columns?.every((column) => column.rows.length <= 5 && column.total >= column.rows.length)).toBe(true);
  });

  it("changes a campaign's status", async () => {
    const campaign = await updateCampaignStatus("cmp-fl-water", "active");
    expect(campaign?.status).toBe("active");
    await updateCampaignStatus("cmp-fl-water", "paused");
  });
});

describe("field library", () => {
  it("hides fields that are switched off from the filterable list", async () => {
    await setFieldFilterable("website", false);
    const keys = (await getFilterableFields()).map((field) => field.key);
    expect(keys).not.toContain("website");
    await setFieldFilterable("website", true);
  });
});

describe("credentials", () => {
  it("signs in the default admin from config and flags the default password", async () => {
    const result = await authenticate(DEFAULT_ADMIN.email.toUpperCase(), DEFAULT_ADMIN.password);
    expect(result?.user.id).toBe(DEFAULT_ADMIN.id);
    expect(result?.credential.usesDefaultPassword).toBe(true);
    expect(await authenticate(DEFAULT_ADMIN.email, "wrong-password")).toBeNull();
  });

  it("gives an invited user a temporary password that must be changed", async () => {
    const user = await inviteUser({ name: "Casey Lin", email: "casey.lin@example.com", role: "recruiter" });
    if (typeof user === "string") throw new Error(user);
    expect(await authenticate(user.email, "anything")).toBeNull();

    const temporary = await issueTemporaryPassword(user.id);
    const first = await authenticate(user.email, temporary);
    expect(first?.credential.mustChange).toBe(true);
    expect(first?.user.status).toBe("active");

    expect(await changePassword(user.id, "not-it", "NewPassw0rd")).toMatch(/incorrect/);
    expect(await changePassword(user.id, temporary, "NewPassw0rd")).toBeNull();
    expect(await getCredentialState(user.id)).toEqual({ mustChange: false, usesDefaultPassword: false });
    expect(await authenticate(user.email, temporary)).toBeNull();
    expect((await authenticate(user.email, "NewPassw0rd"))?.user.id).toBe(user.id);
  });
});
