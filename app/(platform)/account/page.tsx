import { AlertTriangle, Info, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { ROLES } from "@/config/constants";
import { ChangePasswordForm } from "@/components/account/change-password-form";
import { DetailSection } from "@/components/display/detail-section";
import { Avatar } from "@/components/layout/avatar";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getCredentialState } from "@/lib/data/auth";
import { formatRelative } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  const credential = await getCredentialState(user.id);
  const required = credential?.mustChange ?? false;

  return (
    <>
      <PageHeader title="Account" description="Your profile and sign-in password." />
      {required ? (
        <p role="alert" className="mb-6 flex items-start gap-2 rounded-lg border border-possible/30 bg-possible-soft px-4 py-3 text-sm text-possible">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          You signed in with a temporary password. Choose your own password to continue.
        </p>
      ) : credential?.usesDefaultPassword ? (
        <p role="alert" className="mb-6 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
          This account still uses the default administrator password. Change it now.
        </p>
      ) : null}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <Card className="flex items-center gap-4 p-5">
            <Avatar name={user.name} className="size-12 text-base" />
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-ink">{user.name}</p>
              <p className="truncate text-sm text-ink-muted">{user.email}</p>
            </div>
          </Card>
          <DetailSection
            title="Profile"
            icon={UserRound}
            items={[
              { label: "Role", value: ROLES[user.role] },
              { label: "Last sign-in", value: formatRelative(user.lastActiveAt) },
            ]}
          />
        </div>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>{required ? "Choose your password" : "Change password"}</CardTitle>
              <CardDescription>
                {required
                  ? "Enter the temporary password you were given, then pick a new one only you know."
                  : "You'll use the new password the next time you sign in."}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm required={required} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
