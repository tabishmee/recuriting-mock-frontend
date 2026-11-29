import type { ReactNode } from "react";
import { CONTENT_TABS } from "@/config/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { SuspenseRouteTabs } from "@/components/layout/suspense-route-tabs";

export default function ContentLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeader
        title="Content"
        description="Email templates, question sets and drip timing used by campaigns. Emails are sent from a campaign's Profiles tab."
      />
      <SuspenseRouteTabs label="Content sections" tabs={CONTENT_TABS} />
      {children}
    </>
  );
}
