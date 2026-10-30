import { Suspense } from "react";
import { CampaignHeader } from "@/components/campaigns/campaign-header";
import { HeaderSkeleton } from "@/components/feedback/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

async function Header({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CampaignHeader campaignId={id} />;
}

export default function CampaignTabsLayout({ children, params }: LayoutProps<"/campaigns/[id]">) {
  return (
    <>
      <Suspense
        fallback={
          <>
            <HeaderSkeleton />
            <Skeleton className="mb-6 h-10 w-80" />
          </>
        }
      >
        <Header params={params} />
      </Suspense>
      {children}
    </>
  );
}
