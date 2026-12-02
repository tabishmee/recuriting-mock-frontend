import { ArrowUpRight, CircleAlert, Megaphone, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { formatNumber, formatRelative } from "@/lib/utils/format";
import type { RunListItem } from "@/lib/data/runs";

type NextStepsProps = {
  flaggedProfiles: number;
  activeCampaigns: number;
  latestSync: RunListItem | null;
};

export function NextSteps({ flaggedProfiles, activeCampaigns, latestSync }: NextStepsProps) {
  const syncFailed = latestSync?.status === "failed";
  const items = [
    {
      href: "/profiles?dataIssues=any",
      icon: CircleAlert,
      eyebrow: flaggedProfiles ? `${formatNumber(flaggedProfiles)} profiles need review` : "Profile data looks good",
      title: "Review data quality",
      description: "Resolve missing or outdated contact and credential details.",
      tone: flaggedProfiles ? "text-possible bg-possible-soft" : "text-strong bg-strong-soft",
      dot: flaggedProfiles ? "bg-possible" : "bg-strong",
    },
    {
      href: "/campaigns?status=active",
      icon: Megaphone,
      eyebrow: `${formatNumber(activeCampaigns)} active campaigns`,
      title: "Check campaign progress",
      description: "Review match pools and keep priority outreach moving.",
      tone: "text-accent bg-accent-soft",
      dot: "bg-accent",
    },
    {
      href: "/sync-logs",
      icon: RefreshCw,
      eyebrow: latestSync ? `${syncFailed ? "Last refresh failed" : "Last refreshed"} ${formatRelative(latestSync.startedAt)}` : "No refresh yet",
      title: syncFailed ? "Check the latest refresh" : "Review data refreshes",
      description: syncFailed ? "See what needs attention in the activity log." : "Check sample sync history and the current schedule.",
      tone: syncFailed ? "text-danger bg-danger-soft" : "text-info bg-info-soft",
      dot: syncFailed ? "bg-danger" : "bg-info",
    },
  ];

  return (
    <section aria-labelledby="next-steps-heading">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-accent uppercase">Your workspace</p>
          <h2 id="next-steps-heading" className="mt-1 text-lg font-semibold tracking-tight text-ink">A good place to start</h2>
        </div>
        <span className="text-xs text-ink-muted">Suggested next steps</span>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {items.map(({ href, icon: Icon, eyebrow, title, description, tone, dot }) => (
          <Link
            key={title}
            href={href}
            className="group rounded-xl focus-visible:outline-offset-4"
          >
            <Card className="h-full border-border/80 p-4 transition-[border-color,box-shadow,transform] duration-200 group-hover:-translate-y-0.5 group-hover:border-accent/40 group-hover:shadow-pop">
              <div className="flex items-start justify-between gap-3">
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${tone}`}>
                  <Icon aria-hidden className="size-4" />
                </span>
                <ArrowUpRight aria-hidden className="size-4 text-ink-subtle transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs font-medium text-ink-muted">
                <span className={`size-1.5 rounded-full ${dot}`} />
                {eyebrow}
              </p>
              <h3 className="mt-1 text-sm font-semibold text-ink">{title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
