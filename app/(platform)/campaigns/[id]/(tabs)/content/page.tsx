import { Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DripTimeline } from "@/components/content/drip-timeline";
import { EmailPreview } from "@/components/content/email-preview";
import { QuestionList } from "@/components/content/questions/question-list";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCampaign } from "@/lib/data/campaigns";
import { getDripSequence, getEmailTemplate, listEmailTemplates, listQuestionSets } from "@/lib/data/content";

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
  const [template, sequence, templates, questionSets] = await Promise.all([
    getEmailTemplate(campaign.templateId),
    getDripSequence(campaign.dripSequenceId),
    listEmailTemplates(),
    listQuestionSets(),
  ]);
  const templateName = new Map(templates.map((item) => [item.id, item.name]));
  // What the answer page asks comes from the template of the email that was answered.
  const sentTemplateIds = [...new Set(sequence ? sequence.steps.map((step) => step.templateId) : [campaign.templateId])];
  const followUps = sentTemplateIds.flatMap((templateId) => {
    const sent = templates.find((item) => item.id === templateId);
    if (!sent) return [];
    const set = questionSets.find((item) => item.id === sent.interestedQuestionSetId);
    return set ? [{ key: templateId, templateId, templateName: sent.name, set }] : [];
  });

  return (
    <div className="flex flex-col gap-6">
      <p className="flex items-center gap-2 rounded-lg border border-border bg-surface-muted px-4 py-2.5 text-sm text-ink-muted">
        <Info aria-hidden className="size-4 shrink-0 text-accent" />
        <span>
          This is what recipients get. Send it from the Profiles tab and track it on the{" "}
          <Link href={`/campaigns/${campaign.id}/email`} className="font-medium text-accent hover:underline">
            Email tab
          </Link>
          .
        </span>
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
            {template ? (
              <EmailPreview
                subject={template.subject}
                bodyHtml={template.bodyHtml}
                includeResponseButtons={template.includeResponseButtons}
                interestedQuestions={questionSets.find((item) => item.id === template.interestedQuestionSetId)?.name ?? null}
              />
            ) : null}
          </CardContent>
        </Card>
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>{campaign.dripSequenceId ? "Email sequence" : "Sending"}</CardTitle>
                <CardDescription>
                  {campaign.dripSequenceId ? (sequence?.name ?? "Sequence not found") : "One email · no follow-ups"}
                </CardDescription>
              </div>
              {campaign.dripSequenceId ? <ManageLink href={`/content/drip-timing?id=${campaign.dripSequenceId}`} /> : null}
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
                <CardTitle>Questions after the answer</CardTitle>
                <CardDescription>
                  {followUps.length ? "Asked on the answer page before it's saved" : "None: a button click records the answer"}
                </CardDescription>
              </div>
              <ManageLink href={`/content/templates?id=${followUps[0]?.templateId ?? sentTemplateIds[0] ?? ""}`} />
            </CardHeader>
            {followUps.length ? (
              <CardContent className="flex flex-col gap-5">
                {followUps.map((item) => (
                  <section key={item.key} aria-label={item.set.name}>
                    <p className="mb-2 text-sm font-medium text-ink">
                      After “I&apos;m interested”
                      <span className="font-normal text-ink-muted">
                        {" "}· {item.set.name}
                        {sentTemplateIds.length > 1 ? ` · ${item.templateName}` : ""}
                      </span>
                    </p>
                    <QuestionList questions={item.set.questions} />
                  </section>
                ))}
              </CardContent>
            ) : null}
          </Card>
        </div>
      </div>
    </div>
  );
}
