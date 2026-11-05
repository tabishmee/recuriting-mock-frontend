"use client";

import { RotateCcw, ServerOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/** Shown when the backend API can't be reached, instead of a generic error. */
export function ServiceUnavailable({ what }: { what: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Card role="alert" className="mx-auto mt-10 max-w-lg border-possible/40 p-6">
      <span aria-hidden className="grid size-10 place-items-center rounded-lg bg-possible-soft text-possible">
        <ServerOff className="size-5" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-ink">{what} are temporarily unavailable</h2>
      <p className="mt-1 text-sm text-ink-muted">The data service isn&apos;t responding. It usually comes back within a minute.</p>
      {process.env.NODE_ENV === "development" ? (
        <p className="mt-3 rounded-md bg-surface-sunken px-3 py-2 text-xs text-ink-muted">
          Running locally? Start the API: <code className="font-mono text-ink">cd recruiting-backend &amp;&amp; npm run dev</code>
        </p>
      ) : null}
      <Button variant="primary" className="mt-5" disabled={pending} onClick={() => startTransition(() => router.refresh())}>
        <RotateCcw className={pending ? "animate-spin" : undefined} /> Try again
      </Button>
    </Card>
  );
}
