"use client";

import { KeyRound, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { resetUserPasswordAction } from "@/lib/actions/auth";
import { TemporaryPasswordNotice } from "./temporary-password-notice";

/** Admin action: confirm, then generate a new temporary password and show it once. */
export function ResetPasswordButton({ userId, userName }: { userId: string; userName: string }) {
  const [open, setOpen] = useState(false);
  const [issued, setIssued] = useState<{ email: string; password: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const close = (next: boolean) => {
    setOpen(next);
    if (next) return;
    if (issued) router.refresh(); // update the team list's status badge
    setIssued(null);
  };

  const reset = () =>
    startTransition(async () => {
      const result = await resetUserPasswordAction({ userId });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setIssued({ email: result.data.email, password: result.data.temporaryPassword });
    });

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`Reset password for ${userName}`}>
          <KeyRound /> Reset password
        </Button>
      </DialogTrigger>
      <DialogContent
        // Header stays identical in both states so the dialog doesn't jump.
        title={`Reset password for ${userName}`}
        description={issued ? "The new temporary password is ready to share." : "Their current password stops working right away."}
        footer={
          issued ? (
            <Button variant="primary" onClick={() => close(false)}>
              Done
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => close(false)} disabled={pending}>
                Cancel
              </Button>
              <Button variant="danger" onClick={reset} disabled={pending}>
                {pending ? <Loader2 className="animate-spin" /> : <KeyRound />} Reset password
              </Button>
            </>
          )
        }
      >
        <div key={issued ? "issued" : "confirm"} className="animate-fade-in">
          {issued ? (
            <TemporaryPasswordNotice name={userName} email={issued.email} password={issued.password} />
          ) : (
            <p className="text-sm text-ink-muted">A new temporary password will be generated for you to share.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
