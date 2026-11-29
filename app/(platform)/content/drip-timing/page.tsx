import type { Metadata } from "next";
import { DripSequenceEditor } from "@/components/content/drip/drip-sequence-editor";
import { MasterList } from "@/components/display/master-list";
import { NewItemLink } from "@/components/display/new-item-link";
import { EmptyState } from "@/components/feedback/empty-state";
import { Card } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth/current-user";
import { can } from "@/lib/auth/permissions";
import { listDripSequences, listEmailTemplates } from "@/lib/data/content";
import { cumulativeDays } from "@/lib/email/sequence";
import { parseSelectedId } from "@/lib/schemas/queries";
import type { DripSequenceFormValues } from "@/lib/types";

export const metadata: Metadata = { title: "Drip Timing" };

export default async function DripTimingPage({ searchParams }: PageProps<"/content/drip-timing">) {
  const requested = parseSelectedId(await searchParams);
  const [sequences, templates, user] = await Promise.all([listDripSequences(), listEmailTemplates(), getCurrentUser()]);
  const canManage = can(user.role, "content.manage");
  const selected = requested === "new" && canManage ? null : (sequences.find((item) => item.id === requested) ?? sequences[0] ?? null);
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
          subtitle: `${item.steps.length} ${item.steps.length === 1 ? "email" : "emails"} · Day ${cumulativeDays(item.steps).join(", ")}`,
        }))}
        footer={canManage ? <NewItemLink href="/content/drip-timing?id=new" label="New sequence" /> : undefined}
      />
      {selected || canManage ? (
        <DripSequenceEditor
          key={selected?.id ?? "new"}
          sequenceId={selected?.id ?? null}
          defaultValues={values}
          templates={templates.map(({ id, name }) => ({ id, name }))}
          readOnly={!canManage}
        />
      ) : (
        <Card>
          <EmptyState message="No drip sequences yet. An admin can create one." />
        </Card>
      )}
    </div>
  );
}
