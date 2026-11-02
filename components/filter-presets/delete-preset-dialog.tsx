"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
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
  // Keep the last preset while the dialog animates closed, so its text doesn't blank out.
  const [shown, setShown] = useState(preset);
  if (preset && preset !== shown) setShown(preset);
  const used = shown?.usedIn.length ?? 0;

  return (
    <Dialog open={preset !== null} onOpenChange={(open) => (open ? null : onCancel())}>
      <DialogContent
        title={`Delete “${shown?.name ?? ""}”?`}
        description="This can't be undone."
        footer={
          <>
            <Button variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => (preset ? onConfirm(preset) : null)}>
              <Trash2 /> Delete preset
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          {used
            ? `${used} campaign${used === 1 ? " was" : "s were"} built from this preset. They keep their own copy of the criteria and won't change.`
            : "No campaign uses this preset. It will be removed from the Load preset menu."}
        </p>
      </DialogContent>
    </Dialog>
  );
}
