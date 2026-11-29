"use client";

import { Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "./button";
import { Dialog, DialogContent } from "./dialog";

type ConfirmDeleteDialogProps<T> = {
  /** The record to confirm; null keeps the dialog closed. */
  item: T | null;
  title: (item: T) => string;
  confirmLabel: string;
  /** What the delete affects, or why it is blocked. */
  children: (item: T) => ReactNode;
  /** The record can't be deleted yet: only the explanation is shown. */
  blocked?: boolean;
  onCancel: () => void;
  /** May return a promise: the button shows the loader and the dialog stays until it settles. */
  onConfirm: (item: T) => void | Promise<void>;
};

/** Asks before a permanent delete. */
export function ConfirmDeleteDialog<T>({ item, title, confirmLabel, children, blocked = false, onCancel, onConfirm }: ConfirmDeleteDialogProps<T>) {
  // Keep the last record while the dialog animates closed, so its text doesn't blank out.
  const [shown, setShown] = useState(item);
  if (item && item !== shown) setShown(item);
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    if (!item || busy) return;
    setBusy(true);
    try {
      await onConfirm(item);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={item !== null} onOpenChange={(open) => (open || busy ? null : onCancel())}>
      <DialogContent
        title={shown ? title(shown) : ""}
        description={blocked ? "It is still in use." : "This can't be undone."}
        footer={
          <>
            <Button variant="secondary" onClick={onCancel} disabled={busy}>
              {blocked ? "Close" : "Cancel"}
            </Button>
            {blocked ? null : (
              <Button variant="danger" onClick={confirm} loading={busy}>
                <Trash2 /> {confirmLabel}
              </Button>
            )}
          </>
        }
      >
        <div className="flex flex-col gap-2 text-sm text-ink-muted">{shown ? children(shown) : null}</div>
      </DialogContent>
    </Dialog>
  );
}
