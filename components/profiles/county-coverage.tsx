"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { LongText } from "@/components/display/long-text";
import { LONG_TEXT_CHARS } from "@/components/display/long-text-limit";
import { Input } from "@/components/ui/input";

type StateCounties = { state: string; counties: string[] };

/** "IA-Marshall(4),Polk(32);CT-Capitol(62)" → one group per state. */
export function parseCounties(text: string): StateCounties[] {
  return text
    .split(";")
    .map((group) => group.trim())
    .filter(Boolean)
    .map((group) => {
      const match = /^([A-Z]{2})-(.*)$/.exec(group);
      const counties = (match ? match[2]! : group).split(",").map((county) => county.trim()).filter(Boolean);
      return { state: match ? match[1]! : "Other", counties };
    });
}

function Summary({ groups }: { groups: StateCounties[] }) {
  const states = groups.map((group) => group.state);
  const counties = groups.reduce((sum, group) => sum + group.counties.length, 0);
  return (
    <p>
      <span className="font-medium">
        {states.slice(0, 6).join(", ")}
        {states.length > 6 ? ` +${states.length - 6} more` : ""}
      </span>
      <span className="text-ink-muted">
        {" "}
        · {counties.toLocaleString("en-US")} counties in {states.length} {states.length === 1 ? "state" : "states"}
      </span>
    </p>
  );
}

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
      <dl className="divide-y divide-border rounded-md border border-border">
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

/** Service-territory counties: a one-line summary, with the full list by state in a modal. */
export function CountyCoverage({ text }: { text: string }) {
  const groups = useMemo(() => parseCounties(text), [text]);
  const counties = groups.reduce((sum, group) => sum + group.counties.length, 0);
  if (text.length <= LONG_TEXT_CHARS) return <span>{text.replace(/,(?=\S)/g, ", ")}</span>;
  return (
    <LongText
      label="County by zip"
      text={text}
      preview={<Summary groups={groups} />}
      description={`${counties.toLocaleString("en-US")} counties in ${groups.length} ${groups.length === 1 ? "state" : "states"}`}
    >
      <StateList groups={groups} />
    </LongText>
  );
}
