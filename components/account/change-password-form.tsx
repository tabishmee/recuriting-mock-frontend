"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { PasswordRules } from "@/components/auth/password-rules";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { changePasswordAction } from "@/lib/actions/auth";
import { changePasswordSchema, WRONG_PASSWORD_MESSAGE, type ChangePasswordValues } from "@/lib/schemas/auth";

/** `continueTo`: where to go once the password changed (after a required change of the default password). */
export function ChangePasswordForm({ continueTo }: { continueTo?: string }) {
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { errors, isSubmitting } = form.formState;
  const newPassword = useWatch({ control: form.control, name: "newPassword" });

  const submit = form.handleSubmit(async (values) => {
    const result = await changePasswordAction(values);
    if (!result.ok) {
      form.setError(result.error === WRONG_PASSWORD_MESSAGE ? "currentPassword" : "newPassword", { message: result.error });
      return;
    }
    toast.success("Password updated", { description: "Other devices were signed out. You stay signed in here." });
    form.reset();
    // A full load after the required change, so the app frame drops everything it rendered for the old state.
    if (continueTo) window.location.replace(continueTo);
  });

  return (
    <form onSubmit={submit} noValidate className="flex max-w-md flex-col gap-5">
      <Field id="current-password" label="Current password" error={errors.currentPassword?.message}>
        {(aria) => <PasswordInput {...aria} autoComplete="current-password" {...form.register("currentPassword")} />}
      </Field>
      <Field id="new-password" label="New password" error={errors.newPassword?.message}>
        {(aria) => <PasswordInput {...aria} autoComplete="new-password" {...form.register("newPassword")} />}
      </Field>
      <PasswordRules value={newPassword} />
      <Field id="confirm-password" label="Confirm new password" error={errors.confirmPassword?.message}>
        {(aria) => <PasswordInput {...aria} autoComplete="new-password" {...form.register("confirmPassword")} />}
      </Field>
      <Button type="submit" variant="primary" loading={isSubmitting} className="self-start">
        <ShieldCheck />
        Update password
      </Button>
    </form>
  );
}
