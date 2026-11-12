"use client";

import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import type { FilterPreset } from "@/lib/types";

type DeletablePreset = Pick<FilterPreset, "id" | "name"> & { usedIn: unknown[] };

type DeletePresetDialogProps<T extends DeletablePreset> = {
  /** The preset to confirm; null keeps the dialog closed. */
  preset: T | null;
  onCancel: () => void;
  onConfirm: (preset: T) => void;
};

/** Confirms a delete. Campaigns built from the preset keep their own criteria. */
export function DeletePresetDialog<T extends DeletablePreset>({ preset, onCancel, onConfirm }: DeletePresetDialogProps<T>) {
  return (
    <ConfirmDeleteDialog
      item={preset}
      title={({ name }) => `Delete “${name}”?`}
      confirmLabel="Delete preset"
      onCancel={onCancel}
      onConfirm={onConfirm}
    >
      {({ usedIn }) => (
        <p>
          {usedIn.length
            ? `${usedIn.length} campaign${usedIn.length === 1 ? " was" : "s were"} built from this preset. They keep their own copy of the criteria and won't change.`
            : "No campaign uses this preset. It will be removed from the Load preset menu."}
        </p>
      )}
    </ConfirmDeleteDialog>
  );
}
