import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEFAULT_PAGE_SIZE } from "@/config/constants";
import { RememberResultsView } from "@/components/campaigns/results/remember-results-view";
import { ResultsBoard } from "@/components/campaigns/results/results-board";
import { ResultsTable } from "@/components/campaigns/results/results-table";
import { getCampaignBoard, getCampaignResults } from "@/lib/data/campaign-results";
import { parseResultQuery, parseView } from "@/lib/schemas/queries";

const BOARD_CARDS_PER_COLUMN = 30;

export const metadata: Metadata = { title: "Campaign profiles" };

/** The profiles a campaign matched, as a table or a board. */
export default async function CampaignProfilesPage({ params, searchParams }: PageProps<"/campaigns/[id]/profiles">) {
  const [{ id }, rawQuery] = await Promise.all([params, searchParams]);
  if (parseView(rawQuery) === "board") {
    const columns = await getCampaignBoard(id, BOARD_CARDS_PER_COLUMN);
    if (!columns) notFound();
    return (
      <RememberResultsView campaignId={id}>
        <ResultsBoard campaignId={id} columns={columns} perColumn={BOARD_CARDS_PER_COLUMN} />
      </RememberResultsView>
    );
  }

  const query = parseResultQuery(rawQuery);
  const results = await getCampaignResults(id, { ...query, pageSize: DEFAULT_PAGE_SIZE });
  if (!results) notFound();

  return (
    <RememberResultsView campaignId={id}>
      <ResultsTable campaignId={id} page={results} summary={results.summary} tab={query.tab} sort={query.sort} />
    </RememberResultsView>
  );
}
