"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { ROLE_OPTIONS, ROLES } from "@/config/constants";
import { Select } from "@/components/ui/select";
import { updateUserRoleAction } from "@/lib/actions/users";
import type { Role } from "@/lib/types";

type UserRoleSelectProps = { userId: string; userName: string; role: Role; disabledReason?: string };

/** Inline role picker with an optimistic update. Disabled (with the reason as a tooltip) for yourself and the last admin. */
export function UserRoleSelect({ userId, userName, role, disabledReason }: UserRoleSelectProps) {
  const [optimisticRole, setOptimisticRole] = useOptimistic(role);
  const [pending, startTransition] = useTransition();

  const change = (value: string) => {
    const next = ROLE_OPTIONS.find((option) => option.value === value)?.value;
    if (!next || next === role) return;
    startTransition(async () => {
      setOptimisticRole(next);
      const result = await updateUserRoleAction({ userId, role: next });
      if (result.ok) toast.success(`${userName} is now ${next === "admin" ? "an" : "a"} ${ROLES[next]}`);
      else toast.error(result.error);
    });
  };

  return (
    <span title={disabledReason} className="inline-block">
      <Select
        aria-label={`Role for ${userName}`}
        className="w-32 sm:w-36"
        value={optimisticRole}
        onValueChange={change}
        options={ROLE_OPTIONS}
        disabled={Boolean(disabledReason) || pending}
      />
    </span>
  );
}
