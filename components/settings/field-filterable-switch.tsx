"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { setFieldFilterableAction } from "@/lib/actions/system";

export function FieldFilterableSwitch({ fieldKey, label, filterable }: { fieldKey: string; label: string; filterable: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(filterable);
  const [, startTransition] = useTransition();

  const toggle = (next: boolean) =>
    startTransition(async () => {
      setOptimistic(next);
      const result = await setFieldFilterableAction({ key: fieldKey, filterable: next });
      if (!result.ok) toast.error(result.error);
    });

  return <Switch checked={optimistic} onCheckedChange={toggle} aria-label={`Use ${label} in filters`} />;
}
