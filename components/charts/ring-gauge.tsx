/** A circular gauge for one share (0 to 1), with the percentage in the middle. */
export function RingGauge({ share, color, size = 64, label }: { share: number; color: string; size?: number; label: string }) {
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, share));
  return (
    <div role="img" aria-label={label} className="relative shrink-0" style={{ width: size, height: size }}>
      <svg aria-hidden width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--surface-sunken)" strokeWidth={stroke} />
        {clamped > 0 ? (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${clamped * circumference} ${circumference}`}
          />
        ) : null}
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-semibold text-ink tabular-nums">{Math.round(clamped * 100)}%</span>
    </div>
  );
}
