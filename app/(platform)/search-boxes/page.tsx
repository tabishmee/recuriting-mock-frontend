import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { MasterList } from "@/components/display/master-list";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { SearchBoxEditor } from "@/components/search-boxes/search-box-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth/current-user";
import { can } from "@/lib/auth/permissions";
import { getSearchBoxUsage, listSearchBoxes, testSearchBox } from "@/lib/data/search-boxes";
import { getFieldLibrary } from "@/lib/data/settings";
import { parseSelectedId } from "@/lib/schemas/queries";
import { SEARCHABLE_FIELD_TYPES } from "@/lib/schemas/search-box";
import type { SearchBoxFormValues } from "@/lib/types";
import { FreshOnReturn } from "@/components/forms/fresh-on-return";

export const metadata: Metadata = { title: "Search Boxes" };

/** Ticked in a new box when the field library has them. */
const DEFAULT_FIELDS = ["servicesPerformed", "legalName"];

export default async function SearchBoxesPage({ searchParams }: PageProps<"/search-boxes">) {
  const requested = parseSelectedId(await searchParams);
  const [boxes, usage, library, user] = await Promise.all([listSearchBoxes(), getSearchBoxUsage(), getFieldLibrary(), getCurrentUser()]);
  const canManage = can(user.role, "searchBoxes.manage");
  const fieldOptions = library
    .filter((field) => SEARCHABLE_FIELD_TYPES.includes(field.type))
    .map(({ key, label, section }) => ({ key, label, section }));
  // "New" is only for roles that can save one; everyone else lands on the first box.
  const selected = requested === "new" && canManage ? null : (boxes.find((box) => box.id === requested) ?? boxes[0] ?? null);
  const initialTest = selected ? await testSearchBox(selected) : null;
  const values: SearchBoxFormValues = selected
    ? { name: selected.name, description: selected.description, terms: selected.terms, fields: selected.fields }
    : { name: "", description: "", terms: [], fields: DEFAULT_FIELDS.filter((key) => fieldOptions.some((field) => field.key === key)) };

  return (
    <>
      <PageHeader
        title="Search Boxes"
        description="Packaged Gorilla Search-style lookups: one set of terms searched across several fields at once."
        actions={
          canManage ? (
            <Button asChild variant="primary">
              <Link href="/search-boxes?id=new" scroll={false}>
                <Plus /> New search box
              </Link>
            </Button>
          ) : undefined
        }
      />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <MasterList
          label="Search boxes"
          selectedId={selected?.id ?? null}
          hrefFor={(id) => `/search-boxes?id=${id}`}
          items={boxes.map((box) => ({
            id: box.id,
            title: box.name,
            subtitle: `${box.terms.length} terms · ${box.fields.length} fields`,
            meta: usage[box.id]?.length ? <Badge tone="accent">Used in {usage[box.id].length}</Badge> : null,
          }))}
        />
        {selected || canManage ? (
          <FreshOnReturn>
            <SearchBoxEditor
              key={selected?.id ?? "new"}
              boxId={selected?.id ?? null}
              defaultValues={values}
              fieldOptions={fieldOptions}
              usedBy={(selected && usage[selected.id]?.map((campaign) => campaign.name)) || []}
              initialTest={initialTest}
              readOnly={!canManage}
            />
          </FreshOnReturn>
        ) : (
          <Card>
            <EmptyState message="No search boxes yet. An admin or recruiter can create one." />
          </Card>
        )}
      </div>
    </>
  );
}
