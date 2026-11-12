"use client";

import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import type { Campaign } from "@/lib/types";

export type DeletableCampaign = Pick<Campaign, "id" | "name" | "status">;

type DeleteCampaignDialogProps<T extends DeletableCampaign> = {
  /** The campaign to confirm; null keeps the dialog closed. */
  campaign: T | null;
  onCancel: () => void;
  onConfirm: (campaign: T) => void;
};

/** Confirms a campaign delete and says what goes with it. Profiles are never deleted. */
export function DeleteCampaignDialog<T extends DeletableCampaign>({ campaign, onCancel, onConfirm }: DeleteCampaignDialogProps<T>) {
  return (
    <ConfirmDeleteDialog
      item={campaign}
      title={({ name }) => `Delete “${name}”?`}
      confirmLabel="Delete campaign"
      onCancel={onCancel}
      onConfirm={onConfirm}
    >
      {({ status }) => (
        <>
          <p>The campaign is removed with its criteria, matching history and manual status changes. The profiles stay in the system.</p>
          {status === "active" ? (
            <p>It is active: campaigns that exclude its candidates will stop excluding them.</p>
          ) : null}
        </>
      )}
    </ConfirmDeleteDialog>
  );
}
