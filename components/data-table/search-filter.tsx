"use client";

import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";
import { useSharedUrlState } from "./url-state-context";
import { Spinner } from "@/components/ui/spinner";

const DEBOUNCE_MS = 300;

type SearchFilterProps = { param?: string; placeholder: string; className?: string };

/** URL-bound text search, debounced so typing doesn't fire a request per key. */
export function SearchFilter({ param = "search", placeholder, className }: SearchFilterProps) {
  const { searchParams, setParams, isPending } = useSharedUrlState();
  const current = searchParams.get(param) ?? "";
  const [value, setValue] = useState(current);
  // The last value written to or read from the URL; a mismatch means it changed elsewhere (e.g. Reset).
  const [known, setKnown] = useState(current);
  if (current !== known) {
    setKnown(current);
    setValue(current);
  }

  useEffect(() => {
    const next = value.trim();
    if (next === known) return;
    const timer = setTimeout(() => {
      setKnown(next);
      setParams({ [param]: next || null });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, known, param, setParams]);

  return (
    <div className={cn("relative w-full sm:w-60", className)}>
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-subtle" />
      <Input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setValue("");
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-8 pr-8 pl-9 text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      <span className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center">
        {isPending && value ? (
          <Spinner label="Searching" className="text-ink-subtle" />
        ) : value ? (
          <button
            type="button"
            onClick={() => setValue("")}
            aria-label="Clear search"
            className="grid size-5 place-items-center rounded text-ink-subtle hover:bg-surface-sunken hover:text-ink"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </span>
    </div>
  );
}
