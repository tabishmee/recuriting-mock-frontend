"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type RouteErrorProps = { error: unknown; retry: () => void };

/** Shared body for every route's error.tsx boundary. */
export default function RouteError({ error, retry }: RouteErrorProps) {
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;
  return (
    <Card role="alert" className="mx-auto mt-10 max-w-lg border-danger/30 p-6">
      <p className="text-xs font-semibold tracking-wide text-danger uppercase">Something went wrong</p>
      <h2 className="mt-2 text-base font-semibold text-ink">This page couldn&apos;t load.</h2>
      <p className="mt-1 text-sm text-ink-muted">
        Try again. If it keeps failing, share the reference below with the platform team.
      </p>
      {digest ? <p className="mt-3 font-mono text-xs text-ink-subtle">Reference: {digest}</p> : null}
      <Button variant="primary" className="mt-5" onClick={retry}>
        <RotateCcw /> Try again
      </Button>
    </Card>
  );
}
