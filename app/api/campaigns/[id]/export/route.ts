import { z } from "zod";
import { getCampaignExport } from "@/lib/data/campaign-results";
import { buildResultsTable, toCsv, toXlsx } from "@/lib/export/results-export";
import { resultTabSchema } from "@/lib/schemas/queries";

const formatSchema = z.enum(["csv", "xlsx"]).catch("csv");

const FILE_LABEL = { all: "matched", strong: "strong", possible: "possible", review: "needs-review", ncq: "not-qualified" } as const;

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Downloads a campaign's profiles for one status ("all" = Strong + Possible) as CSV or Excel. */
export async function GET(request: Request, { params }: RouteContext<"/api/campaigns/[id]/export">) {
  const { id } = await params;
  const url = new URL(request.url);
  const format = formatSchema.parse(url.searchParams.get("format"));
  const tab = resultTabSchema.parse(url.searchParams.get("tab"));

  const result = await getCampaignExport(id, tab);
  if (!result) return Response.json({ error: "Campaign not found" }, { status: 404 });

  const table = buildResultsTable(result.rows);
  const fileName = `${slug(result.campaign.name)}-${FILE_LABEL[tab]}.${format}`;
  const headers = { "Content-Disposition": `attachment; filename="${fileName}"`, "Cache-Control": "no-store" };

  if (format === "xlsx") {
    const buffer = await toXlsx(table, result.campaign.name);
    return new Response(buffer, {
      headers: { ...headers, "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
    });
  }
  return new Response(`﻿${toCsv(table)}`, { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8" } });
}
