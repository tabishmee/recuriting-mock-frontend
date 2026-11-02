import ExcelJS from "exceljs";
import { DATA_ISSUES, MATCH_STATUSES } from "@/config/constants";
import type { CampaignResultRow } from "@/lib/data/campaign-results";

export type ExportTable = { headers: string[]; rows: (string | number)[][] };

const OUTCOME_LABEL = { pass: "Pass", fail: "Fail", missing: "Missing" } as const;

/** One row per profile, plus one column per criterion with its outcome. */
export function buildResultsTable(rows: CampaignResultRow[]): ExportTable {
  const criteria = rows[0]?.checks ?? [];
  return {
    headers: [
      "Profile ID",
      "Company",
      "State",
      "Email",
      "Usable email",
      "Status",
      "Status source",
      "Needs review",
      "In another campaign",
      "Required met",
      "Preferred %",
      "Missing counted as met",
      "Data issues",
      ...criteria.map((check) => `${check.importance === "required" ? "[R]" : "[P]"} ${check.label}`),
    ],
    rows: rows.map((row) => [
      row.profileId,
      row.company,
      row.state ?? "",
      row.email ?? "",
      row.hasUsableEmail ? "Yes" : "No",
      MATCH_STATUSES[row.status],
      row.override ? `Set manually by ${row.override.by}` : "Computed",
      row.needsReview ? "Yes" : "No",
      row.excludedBy.map((campaign) => campaign.name).join("; "),
      `${row.requiredMet}/${row.requiredTotal}`,
      row.preferredTotal ? row.preferredPct : "",
      row.preferredAssumed || "",
      row.flags.map((flag) => DATA_ISSUES[flag]).join("; "),
      ...row.checks.map((check) => OUTCOME_LABEL[check.outcome]),
    ]),
  };
}

function csvCell(value: string | number): string {
  const text = String(value);
  // Neutralize spreadsheet formula injection and quote when needed.
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(table: ExportTable): string {
  return [table.headers, ...table.rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}

export async function toXlsx(table: ExportTable, sheetName: string): Promise<ArrayBuffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName.slice(0, 31));
  sheet.addRow(table.headers).font = { bold: true };
  table.rows.forEach((row) => sheet.addRow(row));
  sheet.views = [{ state: "frozen", ySplit: 1 }];
  sheet.columns.forEach((column, index) => {
    column.width = Math.min(48, Math.max(12, table.headers[index]?.length ?? 12));
  });
  return workbook.xlsx.writeBuffer();
}
