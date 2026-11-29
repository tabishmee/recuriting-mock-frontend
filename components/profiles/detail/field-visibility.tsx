"use client";

import { useId, useSyncExternalStore, type ReactNode } from "react";
import { Switch } from "@/components/ui/switch";

const KEY = "profile.showEmptyFields";
const EVENT = "profile-empty-fields";

// A per-browser preference; storage can throw (private mode), so every access is guarded.
const read = () => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};
const subscribe = (onChange: () => void) => {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};
const write = (show: boolean) => {
  try {
    localStorage.setItem(KEY, show ? "1" : "0");
  } catch {
    // Not saved; the switch still works for this page.
  }
  window.dispatchEvent(new Event(EVENT));
};

/** "Show empty fields", shared by the overview and every detail modal (remembered in this browser). */
export const useShowEmptyFields = () => useSyncExternalStore(subscribe, read, () => false);

export function EmptyFieldsSwitch() {
  const show = useShowEmptyFields();
  const id = useId();
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-2 text-sm text-ink-muted select-none hover:text-ink">
      Show empty fields
      <Switch id={id} checked={show} onCheckedChange={write} />
    </label>
  );
}

/** Rows and cards marked empty inside hide unless the switch is on (see HIDE_WHEN_EMPTY). */
export function EmptyFieldsScope({ children, className }: { children: ReactNode; className?: string }) {
  const show = useShowEmptyFields();
  return (
    <div data-empty={show ? "show" : "hide"} className={`group/fields ${className ?? ""}`}>
      {children}
    </div>
  );
}

/** Wraps the overview: a count of filled fields and the switch, above the cards. */
export function FieldVisibility({ filled, total, children }: { filled: number; total: number; children: ReactNode }) {
  return (
    <EmptyFieldsScope>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-xs text-ink-muted">
          <span className="font-medium text-ink tabular-nums">{filled}</span> of <span className="tabular-nums">{total}</span> fields have a value
        </p>
        <EmptyFieldsSwitch />
      </div>
      {children}
    </EmptyFieldsScope>
  );
}
