"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Check, Copy, MailCheck, UserPlus } from "lucide-react";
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
import { inviteUserAction, type InviteOutcome } from "@/lib/actions/users";
import { inviteUserSchema } from "@/lib/schemas/users";
import type { InviteUserValues } from "@/lib/types";
import { copyText, useInviteLinks } from "./invite-links";

type FormValues = { name: string; email: string; role: InviteUserValues["role"] };

/** What happened to the email; in development the link is shown to copy instead. */
function InviteSent({ outcome }: { outcome: InviteOutcome }) {
  const [copied, setCopied] = useState(false);
  const { user, delivery, inviteUrl, error } = outcome;

  if (delivery === "sent") {
    return (
      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <span aria-hidden className="grid size-11 place-items-center rounded-full bg-strong-soft text-strong">
          <MailCheck className="size-5" />
        </span>
        <p className="text-sm text-ink">
          Invitation sent to <span className="inline-block max-w-full font-medium break-all">{user.email}</span>.
        </p>
        <p className="max-w-sm text-xs text-ink-muted">
          {user.name} sets their own password from the link. It works for 7 days. If it doesn&apos;t arrive, ask them to check spam; you can resend it from the team list after 15 minutes.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-start gap-2 rounded-lg border border-possible/30 bg-possible-soft px-3 py-2.5 text-sm text-possible">
        <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
        {delivery === "logged"
          ? "Email not sent in this environment. Share the link below with them directly."
          : `The account is ready, but the email didn't go out${error ? `: ${error}` : "."} Resend it from the team list.`}
      </p>
      {inviteUrl ? (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-muted p-2 pl-3">
          <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink" title={inviteUrl}>
            {inviteUrl}
          </code>
          <Button
            size="sm"
            onClick={async () => {
              const done = await copyText(inviteUrl);
              setCopied(done);
              if (done) setTimeout(() => setCopied(false), 2000);
              else toast.error("Couldn't copy. Select the link and copy it instead.");
            }}
          >
            {copied ? <Check className="text-strong" /> : <Copy />} {copied ? "Copied" : "Copy link"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/** Admins invite by email; the person chooses their own password. No password is ever shown here. */
export function InviteUserDialog() {
  const [open, setOpen] = useState(false);
  const [outcome, setOutcome] = useState<InviteOutcome | null>(null);
  // Anyone invited while the dialog was open; the team list refreshes once it closes.
  const [invited, setInvited] = useState(false);
  const { remember } = useInviteLinks();
  const form = useForm<FormValues>({ resolver: zodResolver(inviteUserSchema), defaultValues: { name: "", email: "", role: "recruiter" } });
  const { errors, isSubmitting } = form.formState;
  const router = useRouter();

  const close = (next: boolean) => {
    setOpen(next);
    if (next) return;
    if (invited) router.refresh();
    setInvited(false);
    setOutcome(null);
    form.reset();
  };

  const submit = form.handleSubmit(async (values) => {
    const result = await inviteUserAction(values);
    if (!result.ok) {
      form.setError("email", { message: result.error });
      return;
    }
    remember(result.data.user.id, result.data.inviteUrl);
    setInvited(true);
    if (result.data.delivery === "sent") toast.success(`Invitation sent to ${result.data.user.name}`);
    setOutcome(result.data);
  });

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogTrigger asChild>
        <Button variant="primary">
          <UserPlus /> Invite people
        </Button>
      </DialogTrigger>
      <DialogContent
        title={outcome ? (outcome.delivery === "sent" ? "Invitation sent" : `${outcome.user.name} was added`) : "Invite a teammate"}
        description={outcome ? undefined : "They get an email with a link to set their own password."}
        footer={
          outcome ? (
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  setOutcome(null);
                  form.reset();
                }}
              >
                Invite another
              </Button>
              <Button variant="primary" onClick={() => close(false)}>
                Done
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={() => close(false)}>
                Cancel
              </Button>
              <Button type="submit" form="invite-form" variant="primary" loading={isSubmitting}>
                Send invitation
              </Button>
            </>
          )
        }
      >
        {outcome ? (
          <div className="animate-fade-in">
            <InviteSent outcome={outcome} />
          </div>
        ) : (
          <form id="invite-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
            <Field id="invite-name" label="Full name" error={errors.name?.message}>
              {(aria) => <Input {...aria} autoFocus autoComplete="off" {...form.register("name")} />}
            </Field>
            <Field id="invite-email" label="Work email" error={errors.email?.message}>
              {(aria) => <Input {...aria} type="email" autoComplete="off" placeholder="name@company.com" {...form.register("email")} />}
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
