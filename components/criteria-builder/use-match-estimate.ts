"use client";

import { useEffect, useState, useTransition } from "react";
import { estimateMatchingAction } from "@/lib/actions/campaigns";
import type { MatchSummary } from "@/lib/matching/types";
import { criteriaSchema } from "@/lib/schemas/criteria";
import type { CampaignFormValues } from "@/lib/types";

const DEBOUNCE_MS = 350;

/** What decides a live estimate: the criteria plus the campaign's matching options. */
export type EstimateSettings = Pick<
  CampaignFormValues,
  "criteria" | "strongThreshold" | "includeMissingFields" | "excludeRecruited"
> & {
  /** The campaign being edited, so it never excludes against itself. */
  campaignId?: string;
};

/**
 * Debounced live estimate. Runs the same server-side evaluate path as the
 * campaign results, and only once the criteria are complete and valid.
 */
export function useMatchEstimate(settings: EstimateSettings) {
  const [summary, setSummary] = useState<MatchSummary | null>(null);
  const [pending, startTransition] = useTransition();
  const valid = criteriaSchema.safeParse(settings.criteria).success;
  // Form values arrive as fresh objects on every render; compare by content instead.
  const key = JSON.stringify(settings);

  useEffect(() => {
    if (!valid) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      startTransition(async () => {
        const result = await estimateMatchingAction(JSON.parse(key) as EstimateSettings);
        if (!cancelled && result.ok) setSummary(result.data);
      });
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [key, valid]);

  return { summary: valid ? summary : null, pending, valid };
}
