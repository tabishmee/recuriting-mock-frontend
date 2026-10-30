"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { runSyncAction } from "@/lib/actions/system";

/** Mocked "Run sync now". The real version will queue a Zoho Analytics pull. */
export function RunSyncButton() {
  const [pending, startTransition] = useTransition();
  const run = () =>
    startTransition(async () => {
      const result = await runSyncAction();
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Sync finished", {
        description: `${result.data.updated} updated, ${result.data.flagged} flagged.`,
      });
    });
  return (
    <Button variant="primary" onClick={run} disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <RefreshCw />}
      {pending ? "Syncing…" : "Run sync now"}
    </Button>
  );
}
