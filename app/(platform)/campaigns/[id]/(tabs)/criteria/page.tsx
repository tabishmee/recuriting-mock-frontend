import { Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Can } from "@/components/auth/permissions-provider";
import { CriteriaReadonly } from "@/components/campaigns/criteria-readonly";
import { MatchingOptionsSummary } from "@/components/campaigns/matching-options-summary";
import { LogicSentence } from "@/components/criteria-builder/logic-sentence";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCampaign, getCampaignNames } from "@/lib/data/campaigns";
import { listSearchBoxes } from "@/lib/data/search-boxes";
import { getFieldLibrary, getGeneralSettings } from "@/lib/data/settings";
import { buildDescribeContext } from "@/lib/matching/describe";
import { flattenRules } from "@/lib/matching/tree";

export const metadata: Metadata = { title: "Campaign criteria" };

export default async function CampaignCriteriaPage({ params }: PageProps<"/campaigns/[id]/criteria">) {
  const { id } = await params;
  const [campaign, fields, searchBoxes, settings, campaignNames] = await Promise.all([
    getCampaign(id),
    getFieldLibrary(),
    listSearchBoxes(),
    getGeneralSettings(),
    getCampaignNames(),
  ]);
  if (!campaign) notFound();
  const threshold = campaign.strongThreshold ?? settings.strongMatchThreshold;
  const rules = flattenRules(campaign.criteria);
  const required = rules.filter((rule) => rule.importance === "required").length;

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Criteria</CardTitle>
            <CardDescription>
              {required} Required and {rules.length - required} Preferred criteria.
            </CardDescription>
          </div>
          <Can permission="campaigns.manage">
            <Button asChild variant="secondary" size="sm">
              <Link href={`/campaigns/${id}/edit?step=criteria`}>
                <Pencil /> Edit criteria
              </Link>
            </Button>
          </Can>
        </CardHeader>
        <CardContent>
          <CriteriaReadonly node={campaign.criteria} context={buildDescribeContext(fields, searchBoxes)} />
        </CardContent>
      </Card>
      <aside className="flex flex-col gap-4">
        <Card className="p-4">
          <h2 className="mb-2 text-sm font-semibold text-ink">In plain English</h2>
          <LogicSentence criteria={campaign.criteria} fields={fields} searchBoxes={searchBoxes} />
        </Card>
        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold text-ink">Matching options</h2>
          <MatchingOptionsSummary
            includeMissingFields={campaign.includeMissingFields}
            excludeRecruited={campaign.excludeRecruited}
            campaignNames={campaignNames}
          />
        </Card>
        <Card className="p-4 text-sm text-ink-muted">
          <h2 className="mb-2 text-sm font-semibold text-ink">How statuses are assigned</h2>
          <ul className="list-disc space-y-1.5 pl-4">
            <li>
              <span className="font-medium text-strong">Strong Match</span>: every Required criterion met and at
              least {threshold}% of Preferred criteria
              {campaign.includeMissingFields ? ", counting missing values as met" : ""}.
            </li>
            <li>
              <span className="font-medium text-possible">Possible Match</span>: Required met but below the
              threshold, or a Required value is missing (flagged for review).
            </li>
            <li>
              <span className="font-medium text-ncq">Not Currently Qualified</span>: a Required criterion is not
              met, or there is no usable email
              {campaign.excludeRecruited.mode !== "off" ? ", or the profile is already in another active campaign" : ""}.
            </li>
          </ul>
        </Card>
      </aside>
    </div>
  );
}
