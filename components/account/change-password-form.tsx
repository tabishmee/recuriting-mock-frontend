"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Circle, Loader2, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { HOME_PATH } from "@/config/auth";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { changePasswordAction } from "@/lib/actions/auth";
import { changePasswordSchema, PASSWORD_RULES, type ChangePasswordValues } from "@/lib/schemas/auth";
import { cn } from "@/lib/utils/cn";

/** Live checklist of the password rules as the user types. */
function PasswordRules({ value }: { value: string }) {
  return (
    <ul aria-label="Password requirements" className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(value);
        const Icon = met ? Check : Circle;
        return (
          <li key={rule.id} className={cn("flex items-center gap-2 text-xs transition-colors", met ? "text-strong" : "text-ink-muted")}>
            <Icon aria-hidden className={cn("size-3.5", !met && "size-2.5")} />
            {rule.label}
            <span className="sr-only">{met ? "(met)" : "(not met yet)"}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function ChangePasswordForm({ required }: { required: boolean }) {
  const router = useRouter();
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { errors, isSubmitting } = form.formState;
  const newPassword = useWatch({ control: form.control, name: "newPassword" });

  const submit = form.handleSubmit(async (values) => {
    const result = await changePasswordAction(values);
    if (!result.ok) {
      form.setError("currentPassword", { message: result.error });
      return;
    }
    toast.success("Password updated", { description: "Use your new password next time you sign in." });
    form.reset();
    if (required) router.replace(HOME_PATH);
  });

  return (
    <form onSubmit={submit} noValidate className="flex max-w-md flex-col gap-5">
      <Field
        id="current-password"
        label={required ? "Temporary password" : "Current password"}
        error={errors.currentPassword?.message}
      >
        {(aria) => <PasswordInput {...aria} autoComplete="current-password" {...form.register("currentPassword")} />}
      </Field>
      <Field id="new-password" label="New password" error={errors.newPassword?.message}>
        {(aria) => <PasswordInput {...aria} autoComplete="new-password" {...form.register("newPassword")} />}
      </Field>
      <PasswordRules value={newPassword} />
      <Field id="confirm-password" label="Confirm new password" error={errors.confirmPassword?.message}>
        {(aria) => <PasswordInput {...aria} autoComplete="new-password" {...form.register("confirmPassword")} />}
      </Field>
      <Button type="submit" variant="primary" disabled={isSubmitting} className="self-start">
        {isSubmitting ? <Loader2 className="animate-spin" /> : <ShieldCheck />}
        {required ? "Set my password" : "Update password"}
      </Button>
    </form>
  );
}
