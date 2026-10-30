"use client";

import { X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useState, type KeyboardEvent } from "react";
import { controlClassName } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

type TagInputProps = {
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  className?: string;
};

/** Free-entry chips: Enter or comma adds, Backspace on empty input removes the last. */
export function TagInput({
  value,
  onChange,
  placeholder = "Type and press Enter",
  id,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: TagInputProps) {
  const [draft, setDraft] = useState("");

  const commit = () => {
    const entries = draft.split(",").map((entry) => entry.trim()).filter(Boolean);
    const fresh = entries.filter((entry) => !value.some((existing) => existing.toLowerCase() === entry.toLowerCase()));
    if (fresh.length) onChange([...value, ...fresh]);
    setDraft("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commit();
    } else if (event.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div
      className={cn(
        controlClassName,
        "flex min-h-9 flex-wrap items-center gap-1 px-1.5 py-1 focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/15",
        ariaInvalid && "border-danger",
        className,
      )}
    >
      <AnimatePresence initial={false}>
        {value.map((tag) => (
          <motion.span
            key={tag}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15 }}
            className="inline-flex items-center gap-1 rounded-md bg-accent-soft py-0.5 pr-1 pl-2 text-xs font-medium text-accent"
          >
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => onChange(value.filter((existing) => existing !== tag))}
              className="rounded p-0.5 transition-colors hover:bg-accent/15"
            >
              <X aria-hidden className="size-3" />
            </button>
          </motion.span>
        ))}
      </AnimatePresence>
      <input
        id={id}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={commit}
        placeholder={value.length ? "" : placeholder}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        className="h-6 min-w-24 flex-1 bg-transparent px-1 text-sm text-ink outline-none placeholder:text-ink-subtle"
      />
    </div>
  );
}
