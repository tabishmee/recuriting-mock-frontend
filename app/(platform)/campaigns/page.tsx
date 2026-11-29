import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DEFAULT_PAGE_SIZE } from "@/config/constants";
import { Can } from "@/components/auth/permissions-provider";
import { CampaignsBoard } from "@/components/campaigns/campaigns-board";
import { CampaignsTable } from "@/components/campaigns/campaigns-table";
import { ViewToggle } from "@/components/display/view-toggle";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { listCampaigns } from "@/lib/data/campaigns";
import { parseCampaignQuery, parseView } from "@/lib/schemas/queries";

export const metadata: Metadata = { title: "Campaigns" };

export default async function CampaignsPage({ searchParams }: PageProps<"/campaigns">) {
  const params = await searchParams;
  const view = parseView(params);
  const query = parseCampaignQuery(params);
  const page = await listCampaigns({ ...query, pageSize: view === "board" ? 500 : DEFAULT_PAGE_SIZE });
  // A page past the end (its last campaign was just deleted) falls back to the last page that has rows.
  if (!page.rows.length && page.total && query.page > 1) {
    const last = new URLSearchParams(Object.entries(params).flatMap(([key, value]) => (typeof value === "string" ? [[key, value]] : [])));
    last.set("page", String(Math.ceil(page.total / page.pageSize)));
    redirect(`/campaigns?${last}`);
  }

  return (
    <>
      <PageHeader
        title="Campaigns"
        description="Structured searches that sort profiles into Strong, Possible and Not Currently Qualified."
        actions={
          <>
            {view === "board" ? <ViewToggle value="board" /> : null}
            <Can permission="campaigns.manage">
              <Button asChild variant="primary">
                <Link href="/campaigns/new">
                  <Plus /> New campaign
                </Link>
              </Button>
            </Can>
          </>
        }
      />
      {view === "board" ? <CampaignsBoard campaigns={page.rows} /> : <CampaignsTable page={page} sort={query.sort} />}
    </>
  );
}
