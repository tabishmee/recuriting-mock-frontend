"use client";

import { Maximize2, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { groupCounties, type StateCounties } from "@/lib/profiles/detail";

const plural = (count: number, one: string, many: string) => `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`;

function StateList({ groups }: { groups: StateCounties[] }) {
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return groups;
    return groups
      .map((group) =>
        group.state.toLowerCase() === needle ? group : { ...group, counties: group.counties.filter((county) => county.toLowerCase().includes(needle)) },
      )
      .filter((group) => group.counties.length);
  }, [groups, query]);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-subtle" />
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter by state or county" aria-label="Filter counties" className="pl-9" />
      </div>
      {shown.length === 0 ? <p className="py-6 text-center text-sm text-ink-muted">No counties match “{query}”.</p> : null}
      <dl className="max-h-[60vh] divide-y divide-border overflow-y-auto rounded-md border border-border">
        {shown.map((group) => (
          <div key={group.state} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 px-3 py-2.5 text-sm">
            <dt className="font-semibold text-ink">
              {group.state}
              <span className="block text-xs font-normal text-ink-muted tabular-nums">{group.counties.length}</span>
            </dt>
            <dd className="leading-6 text-ink">{group.counties.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Counties served ("LA-Acadia"): a one-line summary, with the full list by state in a modal. */
export function CountyCoverage({ counties }: { counties: string[] }) {
  const groups = useMemo(() => groupCounties(counties), [counties]);
  const summary = `${plural(counties.length, "county", "counties")} in ${plural(groups.length, "state", "states")}`;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2">
      <span className="text-ink">{summary}</span>
      <Dialog>
        <DialogTrigger asChild>
          <button type="button" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
            <Maximize2 aria-hidden className="size-3" /> View all
          </button>
        </DialogTrigger>
        <DialogContent title="Counties served" description={summary} className="max-w-2xl">
          <StateList groups={groups} />
        </DialogContent>
      </Dialog>
    </span>
  );
}
