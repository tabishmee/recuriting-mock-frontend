import type { Metadata } from "next";
import { CAMPAIGN_TYPES } from "@/config/campaign-types";
import { TemplateEditor } from "@/components/content/templates/template-editor";
import { MasterList } from "@/components/display/master-list";
import { NewItemLink } from "@/components/display/new-item-link";
import { listEmailTemplates } from "@/lib/data/content";
import { parseSelectedId } from "@/lib/schemas/queries";
import type { EmailTemplateFormValues } from "@/lib/types";
import { formatRelative } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Email Templates" };

const EMPTY_TEMPLATE: EmailTemplateFormValues = {
  name: "",
  campaignType: "recruiting",
  subject: "",
  bodyHtml: "<p>Hi {{poc_name}},</p><p></p>",
};

export default async function TemplatesPage({ searchParams }: PageProps<"/content/templates">) {
  const requested = parseSelectedId(await searchParams);
  const templates = await listEmailTemplates();
  const selected = requested === "new" ? null : (templates.find((item) => item.id === requested) ?? templates[0] ?? null);
  const values: EmailTemplateFormValues = selected
    ? { name: selected.name, campaignType: selected.campaignType, subject: selected.subject, bodyHtml: selected.bodyHtml }
    : EMPTY_TEMPLATE;

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <MasterList
        label="Email templates"
        selectedId={selected?.id ?? null}
        hrefFor={(id) => `/content/templates?id=${id}`}
        items={templates.map((item) => ({
          id: item.id,
          title: item.name,
          subtitle: `${CAMPAIGN_TYPES[item.campaignType].label} · edited ${formatRelative(item.updatedAt)}`,
        }))}
        footer={<NewItemLink href="/content/templates?id=new" label="New template" />}
      />
      <TemplateEditor key={selected?.id ?? "new"} templateId={selected?.id ?? null} defaultValues={values} />
    </div>
  );
}
