import type { Metadata } from "next";
import { GitCompareArrows, Mail } from "lucide-react";
import Link from "next/link";
import { EmailRunsTable } from "@/components/email/email-runs-table";
import { RunsTable } from "@/components/sync-logs/runs-table";
import { getEmailRun, listEmailRuns } from "@/lib/data/email";
import { getCampaignRuns } from "@/lib/data/runs";
import { parseSelectedId } from "@/lib/schemas/queries";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "Campaign logs" };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Matching runs (the default) or the campaign's email sends, switched with `?view=email`; a row opens in the side panel. */
export default async function CampaignLogsPage({ params, searchParams }: PageProps<"/campaigns/[id]/logs">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const view = one(query["view"]) === "email" ? "email" : "runs";
  const sendKey = view === "email" ? one(query["send"])?.slice(0, 200) : undefined;

  const [runs, sends, selectedSend] = await Promise.all([
    getCampaignRuns(id),
    listEmailRuns(id),
    sendKey ? getEmailRun(id, sendKey) : Promise.resolve(null),
  ]);
  const base = `/campaigns/${id}/logs`;

  const switcher = (
    <nav aria-label="Log type" className="inline-flex w-fit items-center self-start rounded-lg border border-border bg-surface-sunken p-0.5">
      {(
        [
          { key: "runs", label: "Matching runs", icon: GitCompareArrows, tone: "text-accent", count: runs.length, href: base },
          { key: "email", label: "Email sends", icon: Mail, tone: "text-info", count: sends?.length ?? null, href: `${base}?view=email` },
        ] as const
      ).map((item) => (
        <Link
          key={item.key}
          href={item.href}
          scroll={false}
          aria-current={view === item.key ? "page" : undefined}
          className={cn(
            "flex h-7 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors",
            view === item.key ? "bg-surface text-ink shadow-card" : "text-ink-muted hover:text-ink",
          )}
        >
          <item.icon aria-hidden className={cn("size-3.5", view === item.key ? item.tone : "text-ink-subtle")} />
          {item.label}
          {item.count !== null ? <span className="rounded bg-surface-sunken px-1.5 text-ink-muted tabular-nums">{item.count.toLocaleString("en-US")}</span> : null}
        </Link>
      ))}
    </nav>
  );

  if (view === "email") {
    return (
      <div className="flex flex-col gap-4">
        {switcher}
        {sends ? (
          <EmailRunsTable campaignId={id} runs={sends} selected={selectedSend} />
        ) : (
          <p className="rounded-lg border border-border bg-surface px-4 py-10 text-center text-sm text-ink-muted">
            Email sends aren&apos;t available right now. Try again in a moment.
          </p>
        )}
      </div>
    );
  }

  const selectedId = parseSelectedId(query, "run");
  const selected = runs.find((run) => run.id === selectedId);
  // Matching runs have no record-level errors.
  const selectedRun = selected ? { ...selected, recordErrors: [] } : null;
  return (
    <div className="flex flex-col gap-4">
      {switcher}
      <RunsTable
        page={{ rows: runs, total: runs.length, page: 1, pageSize: Math.max(runs.length, 1) }}
        sort={null}
        selectedRun={selectedRun}
        showFilters={false}
      />
    </div>
  );
}
