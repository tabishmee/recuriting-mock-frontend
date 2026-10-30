"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import { formatNumber } from "@/lib/utils/format";

export type BarDatum = { label: string; value: number; detail?: string };

type SimpleBarChartProps = {
  data: BarDatum[];
  /** "bars" = horizontal bars with category labels; "columns" = vertical columns over time. */
  orientation: "bars" | "columns";
  valueLabel: string;
  height?: number;
  /** Shows the value at each bar tip. Use only when there are few bars. */
  labelValues?: boolean;
};

const AXIS_TICK = { fill: "var(--ink-muted)", fontSize: 12 };

function ChartTooltip({ active, label, data, valueLabel }: TooltipContentProps & { data: BarDatum[]; valueLabel: string }) {
  const datum = data.find((item) => item.label === label);
  if (!active || !datum) return null;
  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 text-xs shadow-pop">
      <p className="font-medium text-ink">{datum.label}</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-ink-muted">
        <span aria-hidden className="size-2 rounded-full bg-accent" />
        {valueLabel}: <span className="font-medium text-ink tabular-nums">{formatNumber(datum.value)}</span>
      </p>
      {datum.detail ? <p className="mt-0.5 text-ink-subtle">{datum.detail}</p> : null}
    </div>
  );
}

/** Single-series bar chart in the accent hue, with a screen-reader table. */
export function SimpleBarChart({ data, orientation, valueLabel, height = 220, labelValues = false }: SimpleBarChartProps) {
  const horizontal = orientation === "bars";
  return (
    <figure className="m-0">
      <div aria-hidden style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout={horizontal ? "vertical" : "horizontal"}
            margin={{ top: 8, right: labelValues ? 48 : 8, bottom: 0, left: 0 }}
            barCategoryGap={horizontal ? 8 : "28%"}
          >
            <CartesianGrid stroke="var(--border)" horizontal={!horizontal} vertical={horizontal} />
            {horizontal ? (
              <>
                <XAxis type="number" tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="label" width={150} tick={AXIS_TICK} axisLine={false} tickLine={false} />
              </>
            ) : (
              <>
                <XAxis dataKey="label" tick={AXIS_TICK} axisLine={{ stroke: "var(--border)" }} tickLine={false} />
                <YAxis width={40} tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
              </>
            )}
            <Tooltip
              cursor={{ fill: "var(--accent-soft)", opacity: 0.6 }}
              content={(props) => <ChartTooltip {...props} data={data} valueLabel={valueLabel} />}
            />
            <Bar
              dataKey="value"
              fill="var(--accent)"
              maxBarSize={24}
              radius={horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
              isAnimationActive
              animationDuration={600}
            >
              {labelValues ? (
                <LabelList
                  dataKey="value"
                  position={horizontal ? "right" : "top"}
                  className="tabular-nums"
                  fill="var(--ink)"
                  fontSize={12}
                  formatter={(value) => (typeof value === "number" ? formatNumber(value) : "")}
                />
              ) : null}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((datum) => (
            <tr key={datum.label}>
              <td>{datum.label}</td>
              <td>{datum.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
