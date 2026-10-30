"use client";

import { Braces } from "lucide-react";
import { MERGE_FIELDS } from "@/config/constants";

/** Clickable merge fields; the parent decides where the token is inserted. */
export function MergeFieldChips({ target, onInsert }: { target: string; onInsert: (token: string) => void }) {
  return (
    <div>
      <p className="mb-1.5 text-xs text-ink-muted">
        Insert a merge field into the <span className="font-medium text-ink">{target}</span>
      </p>
      <div className="flex flex-wrap gap-1.5">
        {MERGE_FIELDS.map((field) => (
          <button
            key={field.token}
            type="button"
            // Keep focus (and the caret) in the field being edited.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onInsert(`{{${field.token}}}`)}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-1 text-xs font-medium text-ink-muted transition-colors duration-150 hover:border-accent/50 hover:bg-accent-soft hover:text-accent"
          >
            <Braces aria-hidden className="size-3" />
            {field.label}
          </button>
        ))}
      </div>
    </div>
  );
}
