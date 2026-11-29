"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { acceptInviteAction, resetPasswordAction } from "@/lib/actions/auth";
import { setPasswordSchema, type SetPasswordValues } from "@/lib/schemas/auth";
import { AuthNotice } from "./auth-notice";
import { PasswordRules } from "./password-rules";

type SetPasswordFormProps = { token: string; email: string; mode: "invite" | "reset" };

/** New password + confirmation with the live rules. Invite: signs in and opens the app. Reset: back to sign-in. */
export function SetPasswordForm({ token, email, mode }: SetPasswordFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [redirecting, startRedirect] = useTransition();
  const form = useForm<SetPasswordValues>({ resolver: zodResolver(setPasswordSchema), defaultValues: { password: "", confirmPassword: "" } });
  const { errors, isSubmitting } = form.formState;
  const password = useWatch({ control: form.control, name: "password" });
  const busy = isSubmitting || redirecting;

  const submit = form.handleSubmit(async ({ password: chosen }) => {
    setError(null);
    if (mode === "invite") {
      const result = await acceptInviteAction({ token, password: chosen });
      if (!result.ok) return setError(result.error);
      startRedirect(() => router.replace(result.data.redirectTo));
      return;
    }
    const result = await resetPasswordAction({ token, password: chosen });
    if (!result.ok) return setError(result.error);
    startRedirect(() => router.replace("/login?reset=1"));
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {error ? (
        <AuthNotice tone="danger">
          {error}{" "}
          {mode === "reset" ? (
            <Link href="/forgot-password" className="font-semibold underline-offset-2 hover:underline">
              Request a new link
            </Link>
          ) : null}
        </AuthNotice>
      ) : null}
      {/* Lets password managers save the new password against the right account. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <Field id="new-password" label="New password" error={errors.password?.message}>
        {(aria) => <PasswordInput {...aria} autoComplete="new-password" autoFocus className="h-10" {...form.register("password")} />}
      </Field>
      <PasswordRules value={password} />
      <Field id="confirm-password" label="Confirm password" error={errors.confirmPassword?.message}>
        {(aria) => <PasswordInput {...aria} autoComplete="new-password" className="h-10" {...form.register("confirmPassword")} />}
      </Field>
      <Button type="submit" variant="primary" size="lg" loading={busy} className="mt-1 h-11 w-full">
        {redirecting ? (mode === "invite" ? "Opening the app…" : "Done…") : isSubmitting ? "Saving…" : mode === "invite" ? "Set password and continue" : "Save new password"}
        {!busy ? <ArrowRight /> : null}
      </Button>
    </form>
  );
}
