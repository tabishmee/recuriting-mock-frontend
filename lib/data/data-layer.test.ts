import { describe, expect, it, vi } from "vitest";

// Repositories mark reads as request-time via next/server; outside Next it's a no-op.
vi.mock("next/server", () => ({ connection: async () => undefined }));

const { getProfiles } = await import("./profiles");
const { getCampaign, listCampaigns, saveCampaign, setResultOverride, updateCampaignStatus } = await import("./campaigns");
const { estimateCriteria, getCampaignBoard, getCampaignResults } = await import("./campaign-results");
const { getFilterableFields, setFieldFilterable } = await import("./settings");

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
      estimateCriteria(campaign.criteria),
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
