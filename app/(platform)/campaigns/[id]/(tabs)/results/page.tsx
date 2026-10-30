import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEFAULT_PAGE_SIZE } from "@/config/constants";
import { ResultsBoard } from "@/components/campaigns/results/results-board";
import { ResultsTable } from "@/components/campaigns/results/results-table";
import { getCampaignBoard, getCampaignResults } from "@/lib/data/campaign-results";
import { parseResultQuery, parseView } from "@/lib/schemas/queries";

const BOARD_CARDS_PER_COLUMN = 30;

export const metadata: Metadata = { title: "Campaign results" };

export default async function CampaignResultsPage({ params, searchParams }: PageProps<"/campaigns/[id]/results">) {
  const [{ id }, rawQuery] = await Promise.all([params, searchParams]);
  if (parseView(rawQuery) === "board") {
    const columns = await getCampaignBoard(id, BOARD_CARDS_PER_COLUMN);
    if (!columns) notFound();
    return <ResultsBoard campaignId={id} columns={columns} perColumn={BOARD_CARDS_PER_COLUMN} />;
  }

  const query = parseResultQuery(rawQuery);
  const results = await getCampaignResults(id, { ...query, pageSize: DEFAULT_PAGE_SIZE });
  if (!results) notFound();

  return <ResultsTable campaignId={id} page={results} summary={results.summary} tab={query.tab} sort={query.sort} />;
}
