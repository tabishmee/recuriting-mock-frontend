import { ArrowRight, CircleCheck, CircleDashed, CircleSlash, Eye, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { CHART_COLORS } from "@/config/chart-colors";
import { DATA_ISSUES } from "@/config/constants";
import { DonutChart } from "@/components/charts/donut-chart";
import { FunnelChart } from "@/components/charts/funnel-chart";
import { RingGauge } from "@/components/charts/ring-gauge";
import { SimpleBarChart } from "@/components/charts/simple-bar-chart";
import { TrendChart } from "@/components/charts/trend-chart";
import { StatCard } from "@/components/status/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { CampaignInsights } from "@/lib/data/campaign-results";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatPercent } from "@/lib/utils/format";
import { SegmentedBar } from "./segmented-bar";

const { strong: STRONG, possible: POSSIBLE, accent: ACCENT } = CHART_COLORS;
const NEUTRAL = "var(--border-strong)";
const SERIES = [
  { key: "strong", label: "Strong", color: STRONG },
  { key: "possible", label: "Possible", color: POSSIBLE },
];
const runLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" });

type SectionProps = { title: string; description: string; action?: ReactNode; children: ReactNode; className?: string };

/** A titled card whose body stretches, so cards in one row end level with each other. */
function Section({ title, description, action, children, className }: SectionProps) {
  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {action}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">{children}</CardContent>
    </Card>
  );
}

const Swatch = ({ color }: { color: string }) => <span aria-hidden className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: color }} />;

function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
      {SERIES.map((item) => (
        <li key={item.key} className="flex items-center gap-1.5">
          <Swatch color={item.color} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

const Empty = ({ children }: { children: ReactNode }) => (
  <p className="flex flex-1 items-center justify-center py-8 text-center text-sm text-ink-muted">{children}</p>
);

/** The campaign at a glance: who matched, why, where they are, how it changed and how clean the data is. */
export function CampaignInsightsView({ insights }: { insights: CampaignInsights }) {
  const { summary, campaign } = insights;
  const pool = summary.strong + summary.possible;
  const profilesHref = `/campaigns/${campaign.id}/profiles`;
  const target = campaign.targetCount;
  const unreachable = insights.eligible - insights.contactable;

  // The ring shows the matched profiles only; "not qualified" is listed under it for reference.
  const statuses = [
    { label: "Strong Match", value: summary.strong, color: STRONG, href: `${profilesHref}?tab=strong`, share: formatPercent(summary.strong, pool) },
    { label: "Possible Match", value: summary.possible, color: POSSIBLE, href: `${profilesHref}?tab=possible`, share: formatPercent(summary.possible, pool) },
    { label: "Not qualified", value: summary.ncq, color: NEUTRAL, href: `${profilesHref}?tab=ncq`, share: "" },
  ];
  const funnel = [
    { label: "All synced profiles", value: summary.total, note: "From the last Zoho sync" },
    { label: "Pass the Required criteria", value: insights.eligible, note: "Or have data a person should check" },
    { label: "Have a usable email", value: insights.contactable, note: unreachable ? `${formatNumber(unreachable)} can't be contacted` : "Everyone can be contacted" },
    { label: "Matched", value: pool, note: summary.excluded ? `${formatNumber(summary.excluded)} left out: in another campaign` : "Strong + Possible" },
    { label: "Strong Match", value: summary.strong, note: "Meet the Preferred threshold too" },
  ];
  const facts = [
    { label: "Needs review", value: summary.review, hint: "Required data missing" },
    { label: "Left out", value: summary.excluded, hint: "In another campaign" },
    { label: "Changed by hand", value: insights.manualOverrides, hint: "Manual status" },
    { label: "No usable email", value: unreachable, hint: "Can't be reached" },
  ];
  const topState = Math.max(1, ...insights.states.map((state) => state.strong + state.possible));
  const flags = [...insights.flags].sort((a, b) => b.count - a.count);
  const trend = insights.trend.map((run) => ({ label: runLabel.format(new Date(run.at)), strong: run.strong, possible: run.possible }));

  return (
    <div className="flex flex-col gap-6">
      <div className="stagger-children grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Matched profiles"
          value={formatNumber(pool)}
          icon={Users}
          tone="accent"
          className="col-span-2 lg:col-span-1"
          hint={
            <>
              <div aria-hidden className="mb-1.5 h-1.5 rounded-full bg-accent-soft">
                <div className="h-full rounded-full" style={{ width: `${Math.min(100, (pool / Math.max(1, target)) * 100)}%`, backgroundColor: ACCENT }} />
              </div>
              {pool >= target ? `Target of ${formatNumber(target)} reached` : `${formatPercent(pool, target)} of the ${formatNumber(target)} target`}
            </>
          }
        />
        <StatCard label="Strong Match" value={formatNumber(summary.strong)} icon={CircleCheck} tone="accent" hint={`${formatPercent(summary.strong, pool)} of matched`} />
        <StatCard label="Possible Match" value={formatNumber(summary.possible)} icon={CircleDashed} tone="possible" hint={`${formatPercent(summary.possible, pool)} of matched`} />
        <StatCard label="Needs review" value={formatNumber(summary.review)} icon={Eye} tone={summary.review ? "possible" : "default"} hint="Required data is missing" />
        <StatCard label="Not qualified" value={formatNumber(summary.ncq)} icon={CircleSlash} hint={`of ${formatNumber(summary.total)} profiles`} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Section
          className="xl:col-span-2"
          title="Match breakdown"
          description="Matched profiles, Strong against Possible."
          action={
            <Button asChild variant="secondary" size="sm">
              <Link href={profilesHref}>
                View profiles <ArrowRight />
              </Link>
            </Button>
          }
        >
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <DonutChart slices={statuses.slice(0, 2)} centerValue={formatNumber(pool)} centerLabel="matched" />
            <ul className="w-full min-w-0 flex-1 divide-y divide-border">
              {statuses.map((status) => (
                <li key={status.label}>
                  <Link href={status.href} className="-mx-2 flex items-center gap-2.5 rounded-md px-2 py-2.5 text-sm transition-colors duration-150 hover:bg-surface-muted">
                    <Swatch color={status.color} />
                    <span className="min-w-0 flex-1 truncate text-ink">{status.label}</span>
                    <span className="font-medium text-ink tabular-nums">{formatNumber(status.value)}</span>
                    <span className="w-10 text-right text-xs text-ink-muted tabular-nums">{status.share}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <dl className="mt-auto grid grid-cols-2 gap-3 pt-5">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-lg bg-surface-muted px-3 py-2.5">
                <dt className="text-xs text-ink-muted">{fact.label}</dt>
                <dd className="text-lg font-semibold text-ink">{formatNumber(fact.value)}</dd>
                <dd className="text-xs text-ink-subtle">{fact.hint}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section className="xl:col-span-3" title="From all profiles to Strong Match" description="How many profiles are left after each step. Band widths are compressed so small steps stay visible; the numbers are exact.">
          <div className="flex flex-1 flex-col justify-center">
            <FunnelChart steps={funnel} color={ACCENT} />
          </div>
        </Section>
      </div>

      <Section title="Criteria" description="The share of all profiles that pass each rule. The emptiest rings are the rules that narrow this campaign the most.">
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {insights.rules.map((rule) => (
            <li key={rule.ruleId} className="flex items-center gap-4 rounded-lg border border-border p-4">
              <RingGauge share={rule.pass / Math.max(1, summary.total)} color={STRONG} label={`${formatPercent(rule.pass, summary.total)} of profiles pass`} />
              <div className="min-w-0 flex-1">
                <Badge tone={rule.importance === "required" ? "neutral" : "outline"}>{rule.importance === "required" ? "Required" : "Preferred"}</Badge>
                <p className="mt-1.5 text-sm text-ink">{rule.label}</p>
                <p className="mt-1 text-xs text-ink-muted tabular-nums">
                  {formatNumber(rule.pass)} pass · {formatNumber(rule.fail)} fail · {formatNumber(rule.missing)} no data
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Section title="Matched profiles over time" description="Counts recorded each time matching ran." action={<Legend />}>
          {trend.length > 1 ? (
            <TrendChart data={trend} series={SERIES} height={240} />
          ) : (
            <Empty>Run matching again later (for example after the next sync) to see how the matches change over time.</Empty>
          )}
        </Section>

        <Section title="Preferred score" description="Matched profiles by the share of Preferred criteria they meet.">
          {insights.preferredScores.length ? (
            <SimpleBarChart
              orientation="columns"
              valueLabel="Matched profiles"
              height={240}
              labelValues
              data={insights.preferredScores.map((band) => ({ label: band.label, value: band.count, detail: `${formatPercent(band.count, pool)} of matched` }))}
            />
          ) : (
            <Empty>This campaign has no Preferred criteria, so every profile that passes the Required ones is a Strong Match.</Empty>
          )}
        </Section>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Section className="xl:col-span-3" title="Top states" description="Where the matched profiles are, largest first." action={<Legend />}>
          {insights.states.length ? (
            <>
              <ul className="space-y-3">
                {insights.states.map((state) => {
                  const count = state.strong + state.possible;
                  return (
                    <li key={state.state} className="grid grid-cols-[4rem_minmax(0,1fr)_3.5rem] items-center gap-3 text-sm">
                      <span className="truncate text-ink">{state.state}</span>
                      {/* One scale for every row: the widest bar is the state with the most matches. */}
                      <div style={{ width: `${Math.max(3, (count / topState) * 100)}%` }}>
                        <SegmentedBar
                          label={state.state}
                          segments={[
                            { label: "Strong Match", value: state.strong, color: STRONG },
                            { label: "Possible Match", value: state.possible, color: POSSIBLE },
                          ]}
                        />
                      </div>
                      <span className="text-right font-medium text-ink tabular-nums">{formatNumber(count)}</span>
                    </li>
                  );
                })}
              </ul>
              {insights.otherStates ? <p className="mt-4 text-xs text-ink-muted">+ {formatNumber(insights.otherStates)} more in other states</p> : null}
            </>
          ) : (
            <Empty>No matched profiles yet.</Empty>
          )}
        </Section>

        <Section className="xl:col-span-2" title="Data issues among matches" description="Problems in the synced data, worth fixing before outreach.">
          {flags.length ? (
            <ul className="grid grid-cols-2 gap-3">
              {flags.map((flag) => (
                <li key={flag.issue} className="rounded-lg border border-border p-3">
                  <p className="text-xs text-ink-muted">{DATA_ISSUES[flag.issue]}</p>
                  <p className="mt-1 text-xl font-semibold text-ink">{formatNumber(flag.count)}</p>
                  <p className="text-xs text-ink-subtle">{formatPercent(flag.count, pool)} of matched</p>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No data issues among the matched profiles.</Empty>
          )}
        </Section>
      </div>
    </div>
  );
}
