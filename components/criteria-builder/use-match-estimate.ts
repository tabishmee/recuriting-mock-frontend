"use client";

import { useEffect, useState, useTransition } from "react";
import { estimateCriteriaAction } from "@/lib/actions/campaigns";
import type { MatchSummary } from "@/lib/matching/types";
import { criteriaSchema } from "@/lib/schemas/criteria";
import type { CriteriaGroup } from "@/lib/types";

const DEBOUNCE_MS = 350;

/**
 * Debounced live estimate. Runs the same server-side evaluate path as the
 * campaign results, and only once the criteria are complete and valid.
 */
export function useMatchEstimate(criteria: CriteriaGroup, threshold: number) {
  const [summary, setSummary] = useState<MatchSummary | null>(null);
  const [pending, startTransition] = useTransition();
  const valid = criteriaSchema.safeParse(criteria).success;

  useEffect(() => {
    if (!valid) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      startTransition(async () => {
        const result = await estimateCriteriaAction({ criteria, threshold });
        if (!cancelled && result.ok) setSummary(result.data);
      });
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [criteria, threshold, valid]);

  return { summary: valid ? summary : null, pending, valid };
}
