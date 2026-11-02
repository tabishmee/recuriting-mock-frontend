"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteFilterPresetAction } from "@/lib/actions/filter-presets";
import type { FilterPresetSummary } from "@/lib/data/filter-presets";
import { DeletePresetDialog } from "./delete-preset-dialog";

type DeletablePreset = Pick<FilterPresetSummary, "id" | "name" | "usedIn">;

/** Delete action for the preset editor header; returns to the gallery afterwards. */
export function DeletePresetButton({ preset }: { preset: DeletablePreset }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const remove = () => {
    setConfirming(false);
    startTransition(async () => {
      const result = await deleteFilterPresetAction(preset.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`Deleted “${preset.name}”`);
      router.push("/filter-presets");
    });
  };

  return (
    <>
      <Button variant="ghost" onClick={() => setConfirming(true)} disabled={pending} className="text-danger hover:text-danger">
        <Trash2 /> Delete
      </Button>
      <DeletePresetDialog preset={confirming ? preset : null} onCancel={() => setConfirming(false)} onConfirm={remove} />
    </>
  );
}
