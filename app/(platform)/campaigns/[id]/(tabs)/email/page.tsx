import { Send } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DEFAULT_PAGE_SIZE } from "@/config/constants";
import { EmailActions } from "@/components/email/email-actions";
import { EmailStats } from "@/components/email/email-stats";
import { EmailStepFunnel } from "@/components/email/email-step-funnel";
import { RecipientsTable } from "@/components/email/recipients-table";
import { SendingState } from "@/components/email/sending-state";
import { ActiveSends } from "@/components/email/active-sends";
import { TestModeBanner } from "@/components/email/test-mode-banner";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth/current-user";
import { can } from "@/lib/auth/permissions";
import { getCampaign } from "@/lib/data/campaigns";
import { getDripSequence, getEmailTemplate } from "@/lib/data/content";
import { getEmailStatus, getEmailSummary, listEmailBatches, listEmailRecipients } from "@/lib/data/email";
import { parseRecipientQuery } from "@/lib/schemas/queries";
import type { Campaign } from "@/lib/types";

export const metadata: Metadata = { title: "Campaign email" };

/** The steps this campaign sends: its drip sequence, or its template alone. */
async function sendingPlan(campaign: Campaign) {
  const sequence = await getDripSequence(campaign.dripSequenceId);
  if (sequence) return { name: sequence.name, steps: sequence.steps };
  const template = await getEmailTemplate(campaign.templateId);
  return { name: template?.name ?? "No template", steps: template ? [{ label: "Email", delayDays: 0 }] : [] };
}

/** Who was emailed, what they did with it, and the controls for sending. */
export default async function CampaignEmailPage({ params, searchParams }: PageProps<"/campaigns/[id]/email">) {
  const [{ id }, rawQuery] = await Promise.all([params, searchParams]);
  const query = parseRecipientQuery(rawQuery);
  const [campaign, status, summary, recipients, batches, user] = await Promise.all([
    getCampaign(id),
    getEmailStatus(),
    getEmailSummary(id),
    listEmailRecipients(id, { ...query, pageSize: DEFAULT_PAGE_SIZE }),
    listEmailBatches(id),
    getCurrentUser(),
  ]);
  if (!campaign || !summary) notFound();
  const activeSends = <ActiveSends campaignId={id} initial={batches.filter((batch) => batch.status === "queued" || batch.status === "running")} />;

  if (summary.recipients === 0) {
    return (
      <div className="flex flex-col gap-4">
        <TestModeBanner status={status} />
        {activeSends}
        <Card>
          <EmptyState
            message="No emails yet — use Send email on the Profiles tab."
            action={
              <Button asChild variant="primary" size="sm">
                <Link href={`/campaigns/${id}/profiles`}>
                  <Send /> Go to Profiles
                </Link>
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  const plan = await sendingPlan(campaign);
  return (
    <div className="flex flex-col gap-4">
      <TestModeBanner status={status} />
      {activeSends}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SendingState campaignStatus={campaign.status} paused={summary.paused} nextSendAt={summary.nextSendAt} sender={status.sender} />
        {can(user.role, "email.send") ? <EmailActions campaignId={id} paused={summary.paused} pending={summary.pending} /> : null}
      </div>
      <EmailStats summary={summary} />
      <EmailStepFunnel name={plan.name} steps={plan.steps} summary={summary} />
      <RecipientsTable campaignId={id} page={recipients} status={query.status} response={query.response} />
    </div>
  );
}
