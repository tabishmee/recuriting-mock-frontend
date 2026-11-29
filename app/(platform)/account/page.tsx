import { AlertTriangle, History, KeyRound, MonitorSmartphone } from "lucide-react";
import type { Metadata } from "next";
import { HOME_PATH, SESSION_MAX_AGE_SECONDS } from "@/config/auth";
import { ActivityHistoryDialog } from "@/components/account/activity-history-dialog";
import { ActivityList } from "@/components/account/activity-list";
import { ChangePasswordForm } from "@/components/account/change-password-form";
import { ProfileCard } from "@/components/account/profile-card";
import { SignOutOthersButton } from "@/components/account/sign-out-others-button";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth/current-user";
import { listMyActivity } from "@/lib/data/users";
import { cn } from "@/lib/utils/cn";
import { formatDateTime, formatRelative } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Account" };

const PREVIEW = 5;

function SectionIcon({ icon: Icon }: { icon: typeof KeyRound }) {
  return (
    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
      <Icon className="size-4" />
    </span>
  );
}

export default async function AccountPage() {
  // The one page that opens while the account still has the default password; activity unlocks after the change.
  const user = await getCurrentUser({ allowDefaultPassword: true });
  const required = user.usesDefaultPassword;
  // A short preview; the full, paged history opens in a dialog so the page stays the same size as data grows.
  const activity = required ? null : await listMyActivity(PREVIEW + 3).catch(() => null);
  const { name, email, role, avatarColor, createdAt } = user;
  const lastSignInIp = activity?.find((event) => event.action === "signed_in")?.ip?.replace(/^::ffff:/, "") ?? null;

  return (
    <>
      <PageHeader title="Account" description="Your profile, password and recent sign-in activity." />
      {required ? (
        <div role="alert" className="mb-6 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">Choose a new password to continue</p>
            <p className="mt-0.5">This account still uses the default administrator password. Set your own below; the rest of the platform opens once it&apos;s changed.</p>
          </div>
        </div>
      ) : null}
      {/* Two rows on the same columns, so each pair of cards lines up top and bottom. */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[24rem_minmax(0,1fr)]">
        <ProfileCard user={{ name, email, role, avatarColor, createdAt }} />
        <Card className={cn("flex min-w-0 flex-col", required && "ring-2 ring-danger/40")}>
          <CardHeader className="justify-start">
            <SectionIcon icon={KeyRound} />
            <div>
              <CardTitle>Password</CardTitle>
              <CardDescription>
                {user.passwordSetAt ? (
                  <>
                    Last changed{" "}
                    <time dateTime={user.passwordSetAt} title={formatDateTime(user.passwordSetAt)} suppressHydrationWarning>
                      {formatRelative(user.passwordSetAt)}
                    </time>
                    .
                  </>
                ) : (
                  "Not set yet."
                )}{" "}
                Changing it signs you out on every other device.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex-1">
            <ChangePasswordForm continueTo={required ? HOME_PATH : undefined} />
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="justify-start">
            <SectionIcon icon={MonitorSmartphone} />
            <div>
              <CardTitle>Other devices</CardTitle>
              <CardDescription>Left yourself signed in on a shared or lost computer? End every other session at once. You stay signed in here.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-4">
            <dl className="divide-y divide-border rounded-lg border border-border text-sm">
              <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                <dt className="text-ink-muted">Last sign-in</dt>
                <dd className="text-ink">
                  {user.lastSignInAt ? (
                    <time dateTime={user.lastSignInAt} title={formatDateTime(user.lastSignInAt)} suppressHydrationWarning>
                      {formatRelative(user.lastSignInAt)}
                    </time>
                  ) : (
                    "Never"
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                <dt className="text-ink-muted">Signed in from</dt>
                <dd className="truncate text-ink tabular-nums">{lastSignInIp ?? "—"}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                <dt className="text-ink-muted">Sessions last</dt>
                <dd className="text-ink">{SESSION_MAX_AGE_SECONDS / 3600} hours</dd>
              </div>
            </dl>
            <div className="mt-auto flex flex-wrap gap-2">
              <SignOutOthersButton />
              {required ? null : <ActivityHistoryDialog kind="sign_ins" label="Sign-in history" subjectName={name} size="md" />}
            </div>
          </CardContent>
        </Card>
        <Card className="flex min-w-0 flex-col">
          <CardHeader className="justify-start">
            <SectionIcon icon={History} />
            <div>
              <CardTitle>Recent activity</CardTitle>
              <CardDescription>Sign-ins and changes to your account. Something you don&apos;t recognise? Change your password.</CardDescription>
            </div>
            {required ? null : (
              <div className="ml-auto shrink-0">
                <ActivityHistoryDialog kind="all" label="View all" subjectName={name} />
              </div>
            )}
          </CardHeader>
          <CardContent className="flex-1">
            {activity ? (
              <ActivityList events={activity.slice(0, PREVIEW)} subjectName={name} />
            ) : (
              <p className="text-sm text-ink-muted">{required ? "Shows here once you've chosen a new password." : "Activity couldn't be loaded right now."}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
