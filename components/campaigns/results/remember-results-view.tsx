"use client";

import type { ReactNode } from "react";
import { usePersistedQuery } from "@/components/data-table/use-persisted-query";

const REMEMBERED = ["tab", "sort", "page", "view"];

/** Keeps a campaign's status tab, sort, page and view when you open a profile and come back. */
export function RememberResultsView({ campaignId, children }: { campaignId: string; children: ReactNode }) {
  const restoring = usePersistedQuery(`campaign.${campaignId}.profiles.v1`, REMEMBERED);
  return (
    <div aria-busy={restoring} className={restoring ? "pointer-events-none opacity-50 transition-opacity" : undefined}>
      {children}
    </div>
  );
}
