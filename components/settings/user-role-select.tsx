"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { ROLE_OPTIONS, ROLES } from "@/config/constants";
import { Select } from "@/components/ui/select";
import { updateUserRoleAction } from "@/lib/actions/system";
import type { Role } from "@/lib/types";

/** Inline role picker with an optimistic update. */
export function UserRoleSelect({ userId, userName, role }: { userId: string; userName: string; role: Role }) {
  const [optimisticRole, setOptimisticRole] = useOptimistic(role);
  const [, startTransition] = useTransition();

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
    <Select
      aria-label={`Role for ${userName}`}
      className="w-40"
      value={optimisticRole}
      onValueChange={change}
      options={ROLE_OPTIONS}
    />
  );
}
