import { z } from "zod";

/** Rules every new password must meet. Shown to users as a checklist. */
export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { id: "upper", label: "An uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { id: "lower", label: "A lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { id: "number", label: "A number", test: (value: string) => /[0-9]/.test(value) },
] as const;

export const newPasswordSchema = z
  .string()
  .max(128, "Use 128 characters or fewer.")
  .superRefine((value, ctx) => {
    const failed = PASSWORD_RULES.find((rule) => !rule.test(value));
    if (failed) ctx.addIssue({ code: "custom", message: `Password needs: ${failed.label.toLowerCase()}.` });
  });

export const loginSchema = z.object({
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
  password: z.string().min(1, "Enter your password.").max(128),
});

export const loginActionSchema = loginSchema.extend({
  /** Page to return to after sign-in; only same-site paths are honored. */
  next: z.string().max(512).optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, "Repeat the new password."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match.",
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ["newPassword"],
    message: "Choose a password that's different from the current one.",
  });

export type LoginValues = z.input<typeof loginSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
