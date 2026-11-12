"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteCampaignAction } from "@/lib/actions/campaigns";
import { isRedirect } from "@/lib/utils/redirect";
import { DeleteCampaignDialog, type DeletableCampaign } from "./delete-campaign-dialog";

/** Delete action for the campaign header; lands on the campaign list afterwards. */
export function DeleteCampaignButton({ campaign }: { campaign: DeletableCampaign }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  const remove = () => {
    setConfirming(false);
    startTransition(async () => {
      try {
        // On success the action redirects, so only a failure returns here.
        const result = await deleteCampaignAction(campaign.id, true);
        if (!result.ok) toast.error(result.error);
      } catch (error) {
        if (isRedirect(error)) toast.success(`Deleted “${campaign.name}”`);
        throw error;
      }
    });
  };

  return (
    <>
      <Button variant="ghost" onClick={() => setConfirming(true)} disabled={pending} className="text-danger hover:text-danger">
        <Trash2 /> {pending ? "Deleting…" : "Delete"}
      </Button>
      <DeleteCampaignDialog campaign={confirming ? campaign : null} onCancel={() => setConfirming(false)} onConfirm={remove} />
    </>
  );
}
