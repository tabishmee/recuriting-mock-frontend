import type { ReactNode } from "react";
import { SETTINGS_TABS } from "@/config/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { SuspenseRouteTabs } from "@/components/layout/suspense-route-tabs";

/** A static frame so tabs switch instantly; each settings page checks admin access itself (and the sidebar hides Settings for others). */
export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeader title="Settings" description="Email sending, matching rules, team access and the profile fields available to campaigns." />
      <SuspenseRouteTabs label="Settings sections" tabs={SETTINGS_TABS} />
      {children}
    </>
  );
}
