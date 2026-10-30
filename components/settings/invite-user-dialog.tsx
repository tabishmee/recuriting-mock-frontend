"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { ROLE_OPTIONS } from "@/config/constants";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { inviteUserAction } from "@/lib/actions/system";
import { inviteUserSchema } from "@/lib/schemas/settings";
import type { InviteUserValues } from "@/lib/types";
import { TemporaryPasswordNotice } from "./temporary-password-notice";

type Invited = { name: string; email: string; password: string };

export function InviteUserDialog() {
  const [open, setOpen] = useState(false);
  const [invited, setInvited] = useState<Invited | null>(null);
  const form = useForm<InviteUserValues>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: { name: "", email: "", role: "recruiter" },
  });
  const { errors, isSubmitting } = form.formState;
  const router = useRouter();

  const close = (next: boolean) => {
    setOpen(next);
    if (next) return;
    if (invited) router.refresh(); // show the new person in the team list
    setInvited(null);
    form.reset();
  };

  const submit = form.handleSubmit(async (values) => {
    const result = await inviteUserAction(values);
    if (!result.ok) {
      form.setError("email", { message: result.error });
      return;
    }
    toast.success(`${result.data.user.name} was added to the team`);
    setInvited({ name: result.data.user.name, email: result.data.user.email, password: result.data.temporaryPassword });
  });

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogTrigger asChild>
        <Button variant="primary">
          <UserPlus /> Invite user
        </Button>
      </DialogTrigger>
      <DialogContent
        title="Invite a teammate"
        description={
          invited ? "Their account is ready. Share the sign-in details below." : "We'll create their account and a temporary password."
        }
        footer={
          invited ? (
            <Button variant="primary" onClick={() => close(false)}>
              Done
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => close(false)}>
                Cancel
              </Button>
              <Button type="submit" form="invite-form" variant="primary" disabled={isSubmitting}>
                Create account
              </Button>
            </>
          )
        }
      >
        {invited ? (
          <div className="animate-fade-in">
            <TemporaryPasswordNotice {...invited} />
          </div>
        ) : (
          <form id="invite-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
            <Field id="invite-name" label="Full name" error={errors.name?.message}>
              {(aria) => <Input {...aria} autoFocus {...form.register("name")} />}
            </Field>
            <Field id="invite-email" label="Work email" error={errors.email?.message}>
              {(aria) => <Input {...aria} type="email" {...form.register("email")} />}
            </Field>
            <Field id="invite-role" label="Role" error={errors.role?.message}>
              {(aria) => (
                <Controller
                  control={form.control}
                  name="role"
                  render={({ field }) => <Select {...aria} value={field.value} onValueChange={field.onChange} options={ROLE_OPTIONS} />}
                />
              )}
            </Field>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
