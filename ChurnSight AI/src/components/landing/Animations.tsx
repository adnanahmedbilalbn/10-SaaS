"use client";

export function EmberGrid() {
  return (
    <div className="ember-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
  );
}

export function RotatingRings() {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden>
      <div className="absolute h-[500px] w-[500px] animate-rotate rounded-full border border-accent/20" />
      <div className="absolute h-[380px] w-[380px] animate-rotate-reverse rounded-full border border-safe/15" />
      <div className="absolute h-[260px] w-[260px] animate-rotate rounded-full border border-accent/10" />
    </div>
  );
}

export function ParallaxHero({ children }: { children: React.ReactNode }) {
  return <div className="relative">{children}</div>;
}

export function FloatingMetric({
  label,
  value,
  delay = 0,
  className = "",
}: {
  label: string;
  value: string;
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={`card animate-fade-up px-4 py-3 ${className}`}
      style={{ animationDelay: `${delay * 1000}ms` }}
    >
      <div className="font-mono text-lg font-bold text-accent">{value}</div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  );
}

export function RiskPulse() {
  return (
    <div className="relative flex h-3 w-3">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-40" />
      <span className="relative inline-flex h-3 w-3 rounded-full bg-accent" />
    </div>
  );
}

interface ChartPoint {
  label: string;
  value: number;
}

export function SimpleLineChart({
  data,
  dataKey = "value",
  labelKey = "label",
  height = 120,
  color = "#FF4500",
}: {
  data: ChartPoint[];
  dataKey?: string;
  labelKey?: string;
  height?: number;
  color?: string;
}) {
  if (!data.length) return null;
  const values = data.map((d) => d[dataKey as keyof ChartPoint] as number);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const w = 100;
  const h = 80;
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1 || 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h + 20}`} className="w-full" style={{ height }}>
      <polyline fill="none" stroke={color} strokeWidth="2" points={points} />
      {data.map((d, i) => {
        const x = (i / (data.length - 1 || 1)) * w;
        return (
          <text key={i} x={x} y={h + 14} fill="#9A6040" fontSize="8" textAnchor="middle">
            {d[labelKey as keyof ChartPoint] as string}
          </text>
        );
      })}
    </svg>
  );
}

export function SimpleBarChart({
  data,
  keys,
  colors,
  height = 300,
}: {
  data: { label: string; [key: string]: string | number }[];
  keys: string[];
  colors: string[];
  height?: number;
}) {
  const maxVal = Math.max(...data.flatMap((d) => keys.map((k) => Number(d[k]) || 0)), 1);
  const barWidth = 80 / (data.length * keys.length + data.length);

  return (
    <svg viewBox="0 0 400 200" className="w-full" style={{ height }}>
      {data.map((d, di) =>
        keys.map((k, ki) => {
          const val = Number(d[k]) || 0;
          const barH = (val / maxVal) * 160;
          const x = 40 + di * (keys.length * barWidth + 10) + ki * barWidth;
          const y = 170 - barH;
          return (
            <rect
              key={`${di}-${k}`}
              x={x}
              y={y}
              width={barWidth}
              height={barH}
              fill={colors[ki]}
              rx="2"
            />
          );
        })
      )}
      {data.map((d, i) => (
        <text
          key={d.label}
          x={40 + i * (keys.length * barWidth + 10) + (keys.length * barWidth) / 2}
          y="190"
          fill="#9A6040"
          fontSize="10"
          textAnchor="middle"
        >
          {d.label}
        </text>
      ))}
    </svg>
  );
}
