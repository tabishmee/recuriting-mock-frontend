"use client";

import { Check, ChevronDown } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { CAMPAIGN_STATUSES } from "@/config/constants";
import { CampaignStatusBadge } from "@/components/status/status-badges";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { updateCampaignStatusAction } from "@/lib/actions/campaigns";
import type { CampaignStatus } from "@/lib/types";
import { keysOf } from "@/lib/utils/enum";

/** The campaign's status badge, clickable to change it. */
export function CampaignStatusMenu({ campaignId, status }: { campaignId: string; status: CampaignStatus }) {
  const [pending, startTransition] = useTransition();

  const change = (next: CampaignStatus) => {
    if (next === status) return;
    startTransition(async () => {
      const result = await updateCampaignStatusAction({ id: campaignId, status: next });
      if (result.ok) toast.success(`Campaign is now ${CAMPAIGN_STATUSES[next]}`);
      else toast.error(result.error);
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Campaign status: ${CAMPAIGN_STATUSES[status]}. Change status`}
        disabled={pending}
        className="group inline-flex items-center gap-1 rounded-md transition-opacity focus-visible:outline-accent disabled:opacity-60"
      >
        <CampaignStatusBadge status={status} />
        <ChevronDown aria-hidden className="size-3.5 text-ink-muted transition-transform group-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuLabel>Change status</DropdownMenuLabel>
        {keysOf(CAMPAIGN_STATUSES).map((candidate) => (
          <DropdownMenuItem key={candidate} onSelect={() => change(candidate)}>
            <span className="grid size-4 place-items-center">{candidate === status ? <Check /> : null}</span>
            {CAMPAIGN_STATUSES[candidate]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
