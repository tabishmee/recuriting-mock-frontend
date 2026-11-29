import type { Metadata } from "next";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/feedback/skeletons";
import { EmailAccountCard } from "@/components/settings/email-account-card";
import { NoAccess } from "@/components/feedback/no-access";
import { GeneralSettingsForm } from "@/components/settings/general-settings-form";
import { getCurrentUser } from "@/lib/auth/current-user";
import { can } from "@/lib/auth/permissions";
import { getEmailAccount, getGeneralSettings } from "@/lib/data/settings";

export const metadata: Metadata = { title: "General settings" };

/** Brevo can be slow; the form never waits for it. */
async function EmailAccountSection() {
  return <EmailAccountCard account={await getEmailAccount()} />;
}

export default async function GeneralSettingsPage() {
  // Checked here too: a page segment can be requested without its layout.
  const [settings, user] = await Promise.all([getGeneralSettings(), getCurrentUser()]);
  if (!can(user.role, "settings.manage")) return <NoAccess message="Only admins can change settings." />;
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<PanelSkeleton lines={9} />}>
        <EmailAccountSection />
      </Suspense>
      <GeneralSettingsForm defaultValues={settings} />
    </div>
  );
}
