"use client";

import { MonitorSmartphone } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { signOutOtherDevicesAction } from "@/lib/actions/auth";

/** Ends every other session; this browser gets a fresh cookie and stays signed in. */
export function SignOutOthersButton() {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const confirm = () =>
    startTransition(async () => {
      const result = await signOutOtherDevicesAction();
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setOpen(false);
      toast.success("Signed out of all other devices");
    });

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)} className="self-start">
        <MonitorSmartphone /> Sign out of all other devices
      </Button>
      <Dialog open={open} onOpenChange={(next) => (pending ? null : setOpen(next))}>
        <DialogContent
          title="Sign out of all other devices?"
          description="You stay signed in here."
          footer={
            <>
              <Button variant="secondary" onClick={() => setOpen(false)} disabled={pending}>
                Cancel
              </Button>
              <Button variant="primary" onClick={confirm} loading={pending}>
                Sign out others
              </Button>
            </>
          }
        >
          <p className="text-sm text-ink-muted">
            Every other browser and device signed in to your account is signed out right away, for example a shared computer or an old
            laptop.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
