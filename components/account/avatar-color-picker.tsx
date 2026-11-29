"use client";

import { Check } from "lucide-react";
import { AVATAR_COLOR_KEYS, AVATAR_COLORS, type AvatarColorKey } from "@/config/avatar-colors";
import { cn } from "@/lib/utils/cn";

type AvatarColorPickerProps = { value: AvatarColorKey; onChange: (color: AvatarColorKey) => void };

/** The 12 avatar colours as a radio group. Arrow keys move between swatches; Enter, Space or a click picks one (and saves it). */
export function AvatarColorPicker({ value, onChange }: AvatarColorPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Avatar colour"
      className="grid grid-cols-6 gap-2"
      onKeyDown={(event) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const swatches = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")];
        const index = swatches.indexOf(document.activeElement as HTMLButtonElement);
        swatches[(index + step + swatches.length) % swatches.length]?.focus();
      }}
    >
      {AVATAR_COLOR_KEYS.map((key) => {
        const selected = key === value;
        const { bg, fg, label } = AVATAR_COLORS[key];
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            title={label}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(key)}
            style={{ backgroundColor: bg, color: fg, boxShadow: selected ? `0 0 0 2px var(--surface), 0 0 0 4px ${fg}` : undefined }}
            className={cn(
              "grid aspect-square w-full max-w-9 place-items-center rounded-full transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
              selected && "scale-105",
            )}
          >
            {selected ? <Check aria-hidden className="size-4" strokeWidth={3} /> : <span aria-hidden className="size-3 rounded-full" style={{ backgroundColor: fg }} />}
          </button>
        );
      })}
    </div>
  );
}
