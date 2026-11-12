"use client";

import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteCampaignAction } from "@/lib/actions/campaigns";
import type { DeletableCampaign } from "./delete-campaign-dialog";

/** Delete flow for campaign lists: confirm, hide the campaign at once, then delete it. */
export function useDeleteCampaign<T extends DeletableCampaign>(campaigns: T[]) {
  const [target, setTarget] = useState<T | null>(null);
  const [, startTransition] = useTransition();
  // The server list catches up behind the hidden row; a failed delete brings it back.
  const [visible, hide] = useOptimistic(campaigns, (current, id: string) => current.filter((campaign) => campaign.id !== id));

  const confirm = (campaign: T) => {
    setTarget(null);
    startTransition(async () => {
      hide(campaign.id);
      const result = await deleteCampaignAction(campaign.id);
      if (result.ok) toast.success(`Deleted “${campaign.name}”`);
      else toast.error(result.error);
    });
  };

  return { visible, askDelete: setTarget, dialog: { campaign: target, onCancel: () => setTarget(null), onConfirm: confirm } };
}
