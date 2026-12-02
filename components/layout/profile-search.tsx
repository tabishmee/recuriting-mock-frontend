"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import { cn } from "@/lib/utils/cn";

export function ProfileSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentSearch = searchParams.get("search") ?? "";
  const [value, setValue] = useState(currentSearch);
  const [pending, startTransition] = useTransition();

  useEffect(() => setValue(currentSearch), [currentSearch]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = value.trim();
    const params = pathname === "/profiles" ? new URLSearchParams(searchParams.toString()) : new URLSearchParams();
    params.delete("page");
    if (query) params.set("search", query);
    else params.delete("search");
    const next = params.toString();
    startTransition(() => router.push(next ? `/profiles?${next}` : "/profiles"));
  };

  return (
    <form
      role="search"
      onSubmit={submit}
      className={cn(
        "flex h-10 w-full max-w-xl items-center gap-2 rounded-lg border border-border bg-background px-3 transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15",
        pending && "opacity-70",
      )}
    >
      <Search aria-hidden className="size-4 shrink-0 text-ink-subtle" />
      <input
        aria-label="Search profiles"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search companies, people, services..."
        className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm text-ink outline-none placeholder:text-ink-subtle"
      />
      <kbd className="hidden rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] text-ink-subtle sm:inline">Enter</kbd>
    </form>
  );
}
