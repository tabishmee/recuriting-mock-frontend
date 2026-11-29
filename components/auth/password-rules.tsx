"use client";

import { Check, Circle } from "lucide-react";
import { PASSWORD_RULES } from "@/lib/schemas/auth";
import { cn } from "@/lib/utils/cn";

/** Live checklist of the password rules as the user types. */
export function PasswordRules({ value }: { value: string }) {
  return (
    <ul aria-label="Password requirements" className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(value);
        const Icon = met ? Check : Circle;
        return (
          <li key={rule.id} className={cn("flex items-center gap-2 text-xs transition-colors", met ? "text-strong" : "text-ink-muted")}>
            <Icon aria-hidden className={cn("size-3.5", !met && "size-2.5")} />
            {rule.label}
            <span className="sr-only">{met ? "(met)" : "(not met yet)"}</span>
          </li>
        );
      })}
    </ul>
  );
}
