"use client";

import { Loader2, Play } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { runMatchingAction } from "@/lib/actions/campaigns";

export function RunMatchingButton({ campaignId, variant = "accent" }: { campaignId: string; variant?: "accent" | "secondary" }) {
  const [pending, startTransition] = useTransition();
  const run = () =>
    startTransition(async () => {
      const result = await runMatchingAction(campaignId);
      if (result.ok) toast.success("Matching run complete", { description: "Results reflect the latest synced data." });
      else toast.error(result.error);
    });
  return (
    <Button variant={variant} onClick={run} disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <Play />}
      {pending ? "Running…" : "Run matching"}
    </Button>
  );
}
