import { AtSign, CircleAlert, FlaskConical, Lock, Radio, ShieldCheck, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { CHART_COLORS } from "@/config/chart-colors";
import { RingGauge } from "@/components/charts/ring-gauge";
import { SimpleBarChart } from "@/components/charts/simple-bar-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { EmailAccount } from "@/lib/data/settings";
import { cn } from "@/lib/utils/cn";
import { formatNumber, formatPercent } from "@/lib/utils/format";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-12-18" → "Dec 18" (with the year when asked); plain text, so no time zone can move the day. */
const shortDay = (value: string, withYear = false) => {
  const [y, m, d] = value.split("-").map(Number);
  return `${MONTHS[(m ?? 1) - 1]} ${d}${withYear ? `, ${y}` : ""}`;
};
const PLAN_NAMES: Record<string, string> = { free: "Free plan", subscription: "Subscription plan", payAsYouGo: "Pay-as-you-go credits", reseller: "Reseller plan" };

function Stat({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "danger" }) {
  return (
    <div className="min-w-0 rounded-lg bg-surface-muted px-3 py-2.5">
      <p className="truncate text-xs text-ink-muted">{label}</p>
      <p className={cn("mt-0.5 text-lg leading-6 font-semibold tabular-nums", tone === "danger" ? "text-danger" : "text-ink")}>{value}</p>
      {hint ? <p className="truncate text-[11px] text-ink-subtle">{hint}</p> : null}
    </div>
  );
}

function Shell({ badge, children }: { badge?: ReactNode; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Email sending</CardTitle>
          <CardDescription>Your Brevo account at a glance, so there&apos;s no need to open Brevo. Read-only; refreshes every minute.</CardDescription>
        </div>
        {badge}
      </CardHeader>
      {children}
    </Card>
  );
}

/** Where emails come from and how much of the Brevo plan is left, with the last 30 days of sending. */
export function EmailAccountCard({ account }: { account: EmailAccount | null }) {
  if (!account) {
    return (
      <Shell>
        <CardContent>
          <p className="flex items-center gap-2 rounded-lg bg-surface-muted px-4 py-6 text-sm text-ink-muted">
            <CircleAlert aria-hidden className="size-4 shrink-0" /> Email details aren&apos;t available right now. Try again in a moment.
          </p>
        </CardContent>
      </Shell>
    );
  }

  const live = account.mode === "live";
  const modeBadge = live ? (
    <Badge tone="strong" title="Emails go to real recipients">
      <Radio aria-hidden /> Live sending
    </Badge>
  ) : (
    <Badge tone="possible" title="Only allow-listed test profiles receive email">
      <FlaskConical aria-hidden /> Test mode
    </Badge>
  );
  const plan = account.plan;
  const left = plan && plan.limit > 0 ? plan.creditsLeft / plan.limit : 0;
  // The ring turns amber, then red, as the allowance runs out.
  const ringColor = left < 0.1 ? "var(--danger)" : left < 0.25 ? CHART_COLORS.possible : CHART_COLORS.accent;
  const totals = account.days.reduce(
    (sum, item) => ({
      sent: sum.sent + item.sent,
      delivered: sum.delivered + item.delivered,
      clicked: sum.clicked + item.clicked,
      problems: sum.problems + item.bounced + item.blocked,
    }),
    { sent: 0, delivered: 0, clicked: 0, problems: 0 },
  );
  const chart = account.days.map((item) => ({
    label: shortDay(item.date),
    value: item.sent,
    detail: `${formatNumber(item.delivered)} delivered · ${formatNumber(item.clicked)} clicked${item.bounced + item.blocked ? ` · ${formatNumber(item.bounced + item.blocked)} bounced or blocked` : ""}`,
  }));

  return (
    <Shell badge={modeBadge}>
      <CardContent className="flex flex-col gap-5">
        {account.error ? (
          <p className="flex items-start gap-2 rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {account.error}
          </p>
        ) : null}

        {account.connected ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
            <section aria-label="Plan allowance" className="flex flex-col items-center rounded-xl border border-border bg-surface-muted px-5 py-6 text-center">
              {plan ? (
                <>
                  <RingGauge
                    share={left}
                    color={ringColor}
                    size={152}
                    stroke={12}
                    label={`${formatNumber(plan.creditsLeft)} of ${formatNumber(plan.limit)} emails left ${plan.daily ? "today" : "this period"}`}
                  >
                    <span className="text-3xl leading-none font-semibold tracking-tight text-ink tabular-nums">{formatNumber(plan.creditsLeft)}</span>
                    <span className="mt-1 text-xs text-ink-muted">emails left</span>
                  </RingGauge>
                  <p className="mt-4 text-sm text-ink">
                    <span className="font-semibold tabular-nums">{formatNumber(plan.used)}</span> of <span className="tabular-nums">{formatNumber(plan.limit)}</span> used{" "}
                    {plan.daily ? "today" : "this period"}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {plan.daily ? "Resets every day" : plan.periodEnd ? `${shortDay(plan.periodStart)} – ${shortDay(plan.periodEnd, true)}` : `Since ${shortDay(plan.periodStart, true)}`}
                  </p>
                  <Badge tone="outline" className="mt-3">
                    {PLAN_NAMES[plan.type] ?? plan.type}
                  </Badge>
                  {left < 0.1 ? (
                    <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-danger">
                      <TriangleAlert aria-hidden className="size-3.5" /> Almost used up
                    </p>
                  ) : null}
                </>
              ) : (
                <p className="my-auto text-sm text-ink-muted">Brevo didn&apos;t report an email plan.</p>
              )}
            </section>

            <section aria-label="Last 30 days" className="flex min-w-0 flex-col gap-4">
              <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Stat label="Sent" value={formatNumber(totals.sent)} hint="Last 30 days" />
                <Stat label="Delivered" value={totals.sent ? formatPercent(totals.delivered, totals.sent) : "—"} hint={`${formatNumber(totals.delivered)} emails`} />
                <Stat label="Clicked" value={formatNumber(totals.clicked)} hint="Unique clicks" />
                <Stat
                  label="Bounced or blocked"
                  value={formatNumber(totals.problems)}
                  hint={totals.problems ? "Check the email logs" : "None"}
                  tone={totals.problems ? "danger" : undefined}
                />
              </dl>
              <div className="min-w-0">
                <h3 className="mb-1 text-xs font-medium text-ink-muted">Emails sent per day · last 30 days</h3>
                <SimpleBarChart data={chart} orientation="columns" valueLabel="Emails sent" height={176} />
              </div>
            </section>
          </div>
        ) : null}

        <div className="flex flex-col gap-3 rounded-xl border border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-sunken text-ink-muted">
              <AtSign className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                Sender address <Lock aria-label="Read-only" className="size-3" />
              </p>
              <p className="truncate text-sm font-medium text-ink">{account.fromAddress ?? "Not set"}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            {account.fromVerified === true ? (
              <Badge tone="strong">
                <ShieldCheck aria-hidden /> Verified in Brevo
              </Badge>
            ) : account.fromVerified === false ? (
              <Badge tone="danger">
                <TriangleAlert aria-hidden /> Not an active Brevo sender
              </Badge>
            ) : null}
            <span className="text-xs text-ink-subtle">Set on the server, so it can&apos;t be changed here</span>
          </div>
        </div>
      </CardContent>
    </Shell>
  );
}
