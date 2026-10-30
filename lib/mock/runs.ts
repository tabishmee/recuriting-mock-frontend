import { DATA_ISSUES } from "@/config/constants";
import type { DataIssue, Profile, RecordError, Run } from "@/lib/types";
import { now } from "@/lib/utils/clock";
import { createSeededFaker, type SeededFaker } from "./seed";

const HOUR = 3_600_000;

const ISSUE_FIELD: Partial<Record<DataIssue, string>> = {
  invalid_email: "Primary Credentialing Contact Email",
  missing_email: "Primary Credentialing Contact Email",
  missing_phone: "Business Phone Number",
  missing_state: "State/Province",
  missing_year_founded: "Year Founded",
};

function messageFor(issue: DataIssue, profile: Profile): string {
  switch (issue) {
    case "invalid_email":
      return `Invalid email ${profile.credentialingEmail ?? ""}, stored and flagged`;
    case "missing_state":
      return `State/Province empty, kept State By Zip "${profile.stateByZip ?? "?"}" and flagged`;
    default:
      return `${DATA_ISSUES[issue]}, stored and flagged`;
  }
}

/** Record-level errors for a sync, taken from profiles that carry data issues. */
export function recordErrorsFor(profiles: Profile[], faker: SeededFaker, count: number): RecordError[] {
  const flagged = profiles.filter((profile) => profile.dataIssues.some((issue) => ISSUE_FIELD[issue]));
  return faker.helpers.arrayElements(flagged, Math.min(count, flagged.length)).flatMap((profile) => {
    const issue = profile.dataIssues.find((candidate) => ISSUE_FIELD[candidate]);
    if (!issue) return [];
    return [
      {
        profileId: profile.id,
        profileName: profile.profileName,
        field: ISSUE_FIELD[issue] ?? "Profile",
        message: messageFor(issue, profile),
        severity: issue === "invalid_email" || issue === "missing_email" ? ("error" as const) : ("warning" as const),
      },
    ];
  });
}

const MATCHING_CAMPAIGNS = ["cmp-tx-roofing", "cmp-reactivate", "cmp-lionsbridge-compliance", "cmp-fl-water"];

export function generateRuns(profiles: Profile[]): Run[] {
  const faker = createSeededFaker(7);
  const runs: Run[] = [];
  const base = now().getTime();

  for (let day = 0; day < 12; day += 1) {
    const startedAt = new Date(base - day * 24 * HOUR - 3.5 * HOUR);
    const failed = day === 4;
    const errorCount = failed ? 0 : faker.number.int({ min: 4, max: 14 });
    const recordErrors = failed
      ? [{ profileId: "", profileName: "Zoho Analytics", field: "Connection", message: "Zoho Analytics API timed out after 3 retries; no records were changed", severity: "error" as const }]
      : recordErrorsFor(profiles, faker, errorCount);
    runs.push({
      id: `run-sync-${String(day).padStart(2, "0")}`,
      type: "sync",
      campaignId: null,
      startedAt: startedAt.toISOString(),
      durationMs: failed ? 92_000 : faker.number.int({ min: 140_000, max: 410_000 }),
      processed: failed ? 0 : profiles.length,
      added: failed ? 0 : faker.number.int({ min: 0, max: 18 }),
      updated: failed ? 0 : faker.number.int({ min: 60, max: 340 }),
      flagged: failed ? 0 : recordErrors.length,
      errors: recordErrors.filter((error) => error.severity === "error").length,
      status: failed ? "failed" : recordErrors.some((error) => error.severity === "error") ? "partial" : "succeeded",
      triggeredBy: "Schedule",
      recordErrors,
    });
  }

  MATCHING_CAMPAIGNS.flatMap((campaignId) => [campaignId, campaignId]).forEach((campaignId, index) => {
    const startedAt = new Date(base - (index * 29 + 2) * HOUR);
    runs.push({
      id: `run-match-${String(index).padStart(2, "0")}`,
      type: "matching",
      campaignId,
      startedAt: startedAt.toISOString(),
      durationMs: faker.number.int({ min: 2_500, max: 9_000 }),
      processed: profiles.length,
      added: 0,
      updated: faker.number.int({ min: 10, max: 140 }),
      flagged: faker.number.int({ min: 3, max: 30 }),
      errors: 0,
      status: "succeeded",
      triggeredBy: faker.helpers.arrayElement(["Marcus Reed", "Priya Nair", "Jordan Ellis"]),
      recordErrors: [],
    });
  });

  return runs.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}
