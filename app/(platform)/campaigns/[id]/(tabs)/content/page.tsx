import { Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DripTimeline } from "@/components/content/drip-timeline";
import { EmailPreview } from "@/components/content/email-preview";
import { QuestionList } from "@/components/content/questions/question-list";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCampaign } from "@/lib/data/campaigns";
import { getDripSequence, getEmailTemplate, getQuestionSet, listEmailTemplates } from "@/lib/data/content";

export const metadata: Metadata = { title: "Campaign content" };

function ManageLink({ href }: { href: string }) {
  return (
    <Link href={href} className="text-sm font-medium text-accent hover:underline">
      Manage
    </Link>
  );
}

export default async function CampaignContentPage({ params }: PageProps<"/campaigns/[id]/content">) {
  const { id } = await params;
  const campaign = await getCampaign(id);
  if (!campaign) notFound();
  const [template, questionSet, sequence, templates] = await Promise.all([
    getEmailTemplate(campaign.templateId),
    getQuestionSet(campaign.questionSetId),
    getDripSequence(campaign.dripSequenceId),
    listEmailTemplates(),
  ]);
  const templateName = new Map(templates.map((item) => [item.id, item.name]));

  return (
    <div className="flex flex-col gap-6">
      <p className="flex items-center gap-2 rounded-lg border border-possible/30 bg-possible-soft px-4 py-3 text-sm text-possible">
        <Info aria-hidden className="size-4 shrink-0" /> Email sending is coming in a later phase. This is what will be sent.
      </p>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Email template</CardTitle>
              <CardDescription>{template?.name ?? "No template assigned"} · preview with sample values</CardDescription>
            </div>
            <ManageLink href={`/content/templates?id=${campaign.templateId}`} />
          </CardHeader>
          <CardContent>
            {template ? <EmailPreview subject={template.subject} bodyHtml={template.bodyHtml} /> : null}
          </CardContent>
        </Card>
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Drip sequence</CardTitle>
                <CardDescription>{sequence?.name ?? "No sequence assigned"}</CardDescription>
              </div>
              <ManageLink href={`/content/drip-timing?id=${campaign.dripSequenceId}`} />
            </CardHeader>
            <CardContent>
              {sequence ? (
                <DripTimeline
                  steps={sequence.steps.map((step) => ({ ...step, detail: templateName.get(step.templateId) }))}
                />
              ) : null}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Questions</CardTitle>
                <CardDescription>{questionSet?.name ?? "No question set assigned"}</CardDescription>
              </div>
              <ManageLink href={`/content/questions?id=${campaign.questionSetId}`} />
            </CardHeader>
            <CardContent>{questionSet ? <QuestionList questions={questionSet.questions} /> : null}</CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
