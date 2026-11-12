"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";
import { formatNumber } from "@/lib/utils/format";

export type TrendSeries = { key: string; label: string; color: string };
export type TrendPoint = { label: string } & Record<string, number | string>;

const AXIS_TICK = { fill: "var(--ink-muted)", fontSize: 12 };

function TrendTooltip({ active, label, payload, series }: TooltipContentProps & { series: TrendSeries[] }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload as TrendPoint;
  const total = series.reduce((sum, item) => sum + Number(point[item.key] ?? 0), 0);
  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 text-xs shadow-pop">
      <p className="font-medium text-ink">{label}</p>
      {series.map((item) => (
        <p key={item.key} className="mt-0.5 flex items-center gap-1.5 text-ink-muted">
          <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
          {item.label}: <span className="font-medium text-ink tabular-nums">{formatNumber(Number(point[item.key] ?? 0))}</span>
        </p>
      ))}
      {series.length > 1 ? <p className="mt-1 border-t border-border pt-1 text-ink-muted">Total: <span className="font-medium text-ink tabular-nums">{formatNumber(total)}</span></p> : null}
    </div>
  );
}

/** Stacked areas over time: how each series changed from one point to the next. */
export function TrendChart({ data, series, height = 220 }: { data: TrendPoint[]; series: TrendSeries[]; height?: number }) {
  return (
    <figure className="m-0">
      <div aria-hidden style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="label" tick={AXIS_TICK} axisLine={{ stroke: "var(--border)" }} tickLine={false} minTickGap={24} />
            <YAxis width={44} tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip cursor={{ stroke: "var(--border-strong)" }} content={(props) => <TrendTooltip {...props} series={series} />} />
            {series.map((item) => (
              <Area
                key={item.key}
                type="monotone"
                dataKey={item.key}
                stackId="total"
                stroke={item.color}
                strokeWidth={2}
                fill={item.color}
                fillOpacity={0.18}
                dot={{ r: 3, fill: item.color, stroke: "var(--surface)", strokeWidth: 2 }}
                activeDot={{ r: 5 }}
                animationDuration={600}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <thead>
          <tr>
            <th scope="col">Run</th>
            {series.map((item) => (
              <th key={item.key} scope="col">
                {item.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((point) => (
            <tr key={point.label}>
              <td>{point.label}</td>
              {series.map((item) => (
                <td key={item.key}>{point[item.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
