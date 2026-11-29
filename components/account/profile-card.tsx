"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, LockKeyhole } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { AVATAR_COLORS, resolveAvatarColor, type AvatarColorKey } from "@/config/avatar-colors";
import { ROLE_DESCRIPTIONS, ROLES } from "@/config/constants";
import { Avatar } from "@/components/layout/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { updateProfileAction } from "@/lib/actions/auth";
import { profileNameSchema } from "@/lib/schemas/users";
import type { User } from "@/lib/types";
import { formatDate } from "@/lib/utils/format";
import { AvatarColorPicker } from "./avatar-color-picker";

type ProfileCardProps = { user: Pick<User, "name" | "email" | "role" | "avatarColor" | "createdAt"> };

/** Your name and avatar colour (editable), plus what only an admin can change. */
export function ProfileCard({ user }: ProfileCardProps) {
  const [color, setColor] = useOptimistic<AvatarColorKey>(resolveAvatarColor(user.avatarColor, user.name));
  const [, startColor] = useTransition();
  const form = useForm<{ name: string }>({ resolver: zodResolver(profileNameSchema), defaultValues: { name: user.name } });
  const { errors, isSubmitting, isDirty } = form.formState;
  const name = useWatch({ control: form.control, name: "name" });

  const pickColor = (next: AvatarColorKey) => {
    if (next === color) return;
    startColor(async () => {
      setColor(next);
      const result = await updateProfileAction({ avatarColor: next });
      if (result.ok) toast.success(`Avatar colour set to ${AVATAR_COLORS[next].label.toLowerCase()}`);
      else toast.error(result.error);
    });
  };

  const saveName = form.handleSubmit(async (values) => {
    const result = await updateProfileAction({ name: values.name });
    if (!result.ok) {
      form.setError("name", { message: result.error });
      return;
    }
    form.reset({ name: result.data.name });
    toast.success("Name updated");
  });

  return (
    <Card className="flex flex-col">
      <div className="flex items-center gap-4 border-b border-border p-5">
        <Avatar name={name.trim() || user.name} color={color} className="size-14 text-lg" />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-ink">{name.trim() || user.name}</p>
          <p className="truncate text-sm text-ink-muted">{user.email}</p>
        </div>
      </div>

      <form onSubmit={saveName} noValidate className="flex flex-col gap-2 p-5 pb-4">
        <Field id="profile-name" label="Display name" error={errors.name?.message} description="Shown to the team on campaigns, presets and activity.">
          {(aria) => (
            <div className="flex gap-2">
              <Input {...aria} autoComplete="name" maxLength={80} {...form.register("name")} />
              <Button type="submit" variant={isDirty ? "primary" : "secondary"} loading={isSubmitting} disabled={!isDirty}>
                <Check /> Save
              </Button>
            </div>
          )}
        </Field>
      </form>

      <div className="flex flex-col gap-2.5 px-5 pb-5">
        <p className="text-sm font-medium text-ink">Avatar colour</p>
        <AvatarColorPicker value={color} onChange={pickColor} />
      </div>

      <dl className="mt-auto flex flex-col divide-y divide-border border-t border-border text-sm">
        <div className="flex items-center justify-between gap-3 px-5 py-3">
          <dt className="text-ink-muted">Email</dt>
          <dd className="flex min-w-0 items-center gap-1.5 text-ink" title="Only an administrator can change your email">
            <span className="truncate">{user.email}</span>
            <LockKeyhole aria-label="Read-only" className="size-3.5 shrink-0 text-ink-subtle" />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-5 py-3">
          <dt className="text-ink-muted">Role</dt>
          <dd title={ROLE_DESCRIPTIONS[user.role]}>
            <Badge tone="accent">{ROLES[user.role]}</Badge>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-5 py-3">
          <dt className="text-ink-muted">Member since</dt>
          <dd className="text-ink">{formatDate(user.createdAt)}</dd>
        </div>
      </dl>
    </Card>
  );
}
