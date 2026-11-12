"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, type TooltipContentProps } from "recharts";
import { formatNumber, formatPercent } from "@/lib/utils/format";

export type DonutSlice = { label: string; value: number; color: string };

type DonutChartProps = {
  slices: DonutSlice[];
  /** The figure in the middle, e.g. the total. */
  centerValue: string;
  centerLabel: string;
  size?: number;
};

function SliceTooltip({ active, payload, total }: TooltipContentProps & { total: number }) {
  const slice = payload?.[0]?.payload as DonutSlice | undefined;
  if (!active || !slice) return null;
  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 text-xs shadow-pop">
      <p className="flex items-center gap-1.5 font-medium text-ink">
        <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: slice.color }} />
        {slice.label}
      </p>
      <p className="mt-0.5 text-ink-muted tabular-nums">
        {formatNumber(slice.value)} · {formatPercent(slice.value, total)}
      </p>
    </div>
  );
}

/** A ring split into a few parts with the total in the middle. Names and amounts are listed beside it by the caller. */
export function DonutChart({ slices, centerValue, centerLabel, size = 176 }: DonutChartProps) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const shown = slices.filter((slice) => slice.value > 0);
  return (
    <figure className="relative m-0 shrink-0" style={{ width: size, height: size }}>
      <div aria-hidden className="size-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            {/* An empty ring keeps the shape when nothing has matched yet. */}
            <Pie data={[{ value: 1 }]} dataKey="value" innerRadius="68%" outerRadius="100%" fill="var(--surface-sunken)" stroke="none" isAnimationActive={false} />
            <Pie
              data={shown}
              dataKey="value"
              nameKey="label"
              innerRadius="68%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              paddingAngle={shown.length > 1 ? 2 : 0}
              cornerRadius={3}
              stroke="none"
              animationDuration={600}
            >
              {shown.map((slice) => (
                <Cell key={slice.label} fill={slice.color} />
              ))}
            </Pie>
            <Tooltip content={(props) => <SliceTooltip {...props} total={total} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-semibold tracking-tight text-ink">{centerValue}</span>
        <span className="text-xs text-ink-muted">{centerLabel}</span>
      </figcaption>
      <table className="sr-only">
        <tbody>
          {slices.map((slice) => (
            <tr key={slice.label}>
              <th scope="row">{slice.label}</th>
              <td>{slice.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
