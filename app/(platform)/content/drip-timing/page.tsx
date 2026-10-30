import type { Metadata } from "next";
import { DripSequenceEditor } from "@/components/content/drip/drip-sequence-editor";
import { MasterList } from "@/components/display/master-list";
import { NewItemLink } from "@/components/display/new-item-link";
import { listDripSequences, listEmailTemplates } from "@/lib/data/content";
import { parseSelectedId } from "@/lib/schemas/queries";
import type { DripSequenceFormValues } from "@/lib/types";

export const metadata: Metadata = { title: "Drip Timing" };

export default async function DripTimingPage({ searchParams }: PageProps<"/content/drip-timing">) {
  const requested = parseSelectedId(await searchParams);
  const [sequences, templates] = await Promise.all([listDripSequences(), listEmailTemplates()]);
  const selected = requested === "new" ? null : (sequences.find((item) => item.id === requested) ?? sequences[0] ?? null);
  const values: DripSequenceFormValues = selected
    ? { name: selected.name, steps: selected.steps }
    : { name: "", steps: [{ id: "step-invite", label: "Invite", delayDays: 0, templateId: templates[0]?.id ?? "" }] };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <MasterList
        label="Drip sequences"
        selectedId={selected?.id ?? null}
        hrefFor={(id) => `/content/drip-timing?id=${id}`}
        items={sequences.map((item) => ({
          id: item.id,
          title: item.name,
          subtitle: `${item.steps.length} emails over ${item.steps.reduce((sum, step) => sum + step.delayDays, 0)} days`,
        }))}
        footer={<NewItemLink href="/content/drip-timing?id=new" label="New sequence" />}
      />
      <DripSequenceEditor
        key={selected?.id ?? "new"}
        sequenceId={selected?.id ?? null}
        defaultValues={values}
        templates={templates.map(({ id, name }) => ({ id, name }))}
      />
    </div>
  );
}
