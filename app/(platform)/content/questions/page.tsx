import type { Metadata } from "next";
import { QuestionSetEditor } from "@/components/content/questions/question-set-editor";
import { MasterList } from "@/components/display/master-list";
import { NewItemLink } from "@/components/display/new-item-link";
import { listQuestionSets } from "@/lib/data/content";
import { parseSelectedId } from "@/lib/schemas/queries";
import type { QuestionSetFormValues } from "@/lib/types";

export const metadata: Metadata = { title: "Question Sets" };

const EMPTY_SET: QuestionSetFormValues = {
  name: "",
  description: "",
  questions: [{ id: "q-new-1", prompt: "", answerType: "yes_no", options: [], required: true, condition: null }],
};

export default async function QuestionSetsPage({ searchParams }: PageProps<"/content/questions">) {
  const requested = parseSelectedId(await searchParams);
  const sets = await listQuestionSets();
  const selected = requested === "new" ? null : (sets.find((set) => set.id === requested) ?? sets[0] ?? null);
  const values: QuestionSetFormValues = selected
    ? { name: selected.name, description: selected.description, questions: selected.questions }
    : EMPTY_SET;

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <MasterList
        label="Question sets"
        selectedId={selected?.id ?? null}
        hrefFor={(id) => `/content/questions?id=${id}`}
        items={sets.map((set) => ({ id: set.id, title: set.name, subtitle: `${set.questions.length} questions` }))}
        footer={<NewItemLink href="/content/questions?id=new" label="New question set" />}
      />
      <QuestionSetEditor key={selected?.id ?? "new"} setId={selected?.id ?? null} defaultValues={values} />
    </div>
  );
}
