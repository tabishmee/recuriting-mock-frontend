"use client";

import { FlaskConical, Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { SimpleBarChart } from "@/components/charts/simple-bar-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { testSearchBoxAction } from "@/lib/actions/search-boxes";
import { SEARCHABLE_FIELDS, type SearchableField } from "@/lib/schemas/search-box";
import { formatNumber, formatPercent } from "@/lib/utils/format";

export type TestResult = { perField: Record<string, number>; total: number; profileCount: number };

const FIELD_LABELS: Record<string, string> = SEARCHABLE_FIELDS;

/** Counts how many profiles each covered field matches, and the union across fields. */
export function SearchBoxTestPanel({
  terms,
  fields,
  initialResult,
}: {
  terms: string[];
  fields: SearchableField[];
  /** Precomputed on the server for the saved box, so the panel opens with numbers. */
  initialResult: TestResult | null;
}) {
  const [result, setResult] = useState<TestResult | null>(initialResult);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const ready = terms.length > 0 && fields.length > 0;

  const run = () =>
    startTransition(async () => {
      const response = await testSearchBoxAction({ terms, fields });
      setError(response.ok ? null : response.error);
      setResult(response.ok ? response.data : null);
    });

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Test this box</CardTitle>
          <CardDescription>Runs the terms against every synced profile.</CardDescription>
        </div>
        <Button variant="secondary" size="sm" onClick={run} disabled={!ready || pending}>
          {pending ? <Loader2 className="animate-spin" /> : <FlaskConical />} Run test
        </Button>
      </CardHeader>
      <CardContent>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {!ready ? <p className="text-sm text-ink-muted">Add at least one term and one field to test.</p> : null}
        {ready && result ? (
          <div aria-busy={pending} className={pending ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <p className="text-sm text-ink-muted">
              <span className="text-2xl font-semibold text-ink tabular-nums">{formatNumber(result.total)}</span> profiles match
              in total ({formatPercent(result.total, result.profileCount)} of {formatNumber(result.profileCount)})
            </p>
            <h3 className="mt-4 mb-1 text-xs font-medium text-ink-muted">Matches by field</h3>
            <SimpleBarChart
              orientation="bars"
              valueLabel="Matching profiles"
              labelValues
              height={Math.max(120, Object.keys(result.perField).length * 36)}
              data={Object.entries(result.perField).map(([field, value]) => ({
                label: FIELD_LABELS[field] ?? field,
                value,
              }))}
            />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
