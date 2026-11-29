import { z } from "zod";

/** Rules every new password must meet. Shown to users as a checklist. */
export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { id: "upper", label: "An uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { id: "lower", label: "A lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { id: "number", label: "A number", test: (value: string) => /[0-9]/.test(value) },
] as const;

export const WRONG_PASSWORD_MESSAGE = "Your current password is incorrect.";
export const SAME_PASSWORD_MESSAGE = "Choose a password that's different from the current one.";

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
    message: SAME_PASSWORD_MESSAGE,
  });

export const forgotPasswordSchema = z.object({ email: loginSchema.shape.email });

/** New password + confirmation, for the invite and reset pages. */
export const setPasswordSchema = z
  .object({ password: newPasswordSchema, confirmPassword: z.string().min(1, "Repeat the new password.") })
  .refine((values) => values.password === values.confirmPassword, { path: ["confirmPassword"], message: "Passwords don't match." });

/** Raw invite / reset tokens: 32 random bytes, base64url. */
export const authTokenValueSchema = z.string().trim().min(16).max(256).regex(/^[\w-]+$/);

export const tokenPasswordSchema = z.object({ token: authTokenValueSchema, password: newPasswordSchema });

export type LoginValues = z.input<typeof loginSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordValues = z.input<typeof forgotPasswordSchema>;
export type SetPasswordValues = z.infer<typeof setPasswordSchema>;
