import type { Metadata } from "next";
import { FieldFilterableSwitch } from "@/components/settings/field-filterable-switch";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getFieldLibrary } from "@/lib/data/settings";
import type { FieldDefinition, FieldType } from "@/lib/types";

export const metadata: Metadata = { title: "Field Library" };

const TYPE_LABELS: Record<FieldType, string> = {
  text: "Text",
  enum: "Single choice",
  multi: "Multiple choice",
  number: "Number",
  date: "Date",
  boolean: "Yes / No",
};

export default async function FieldLibraryPage() {
  const fields = await getFieldLibrary();
  const sections = Map.groupBy(fields, (field: FieldDefinition) => field.section);

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-ink-muted">
        {fields.length} profile fields synced from Zoho Analytics. Turn off a field to hide it from filters and the criteria
        builder; existing campaigns keep working.
      </p>
      {[...sections.entries()].map(([section, items]) => (
        <Card key={section} className="overflow-hidden">
          <h2 className="border-b border-border px-5 py-3 text-base font-semibold text-ink">
            {section} <span className="text-sm font-normal text-ink-muted">· {items.length}</span>
          </h2>
          <Table aria-label={`${section} fields`}>
            <TableHeader>
              <TableRow>
                <TableHead className="w-1/2">Field</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Key</TableHead>
                <TableHead className="text-right">Usable in filters</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((field) => (
                <TableRow key={field.key} className="hover:bg-surface-muted">
                  <TableCell className="font-medium">
                    {field.label}
                    {field.derived ? <Badge tone="accent" className="ml-2">Derived</Badge> : null}
                  </TableCell>
                  <TableCell className="text-ink-muted">{TYPE_LABELS[field.type]}</TableCell>
                  <TableCell className="font-mono text-xs text-ink-muted">{field.key}</TableCell>
                  <TableCell className="text-right">
                    <FieldFilterableSwitch fieldKey={field.key} label={field.label} filterable={field.filterable} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ))}
    </div>
  );
}
