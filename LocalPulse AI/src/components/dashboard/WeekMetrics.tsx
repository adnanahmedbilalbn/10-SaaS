import type { WeekMetric } from "@/types";

export function WeekMetrics({ metrics }: { metrics: WeekMetric[] }) {
  return (
    <div className="business-card">
      <h2 className="font-display text-lg font-semibold text-text">Week Performance</h2>
      <div className="mt-4 space-y-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0">
            <span className="text-sm text-muted">{metric.label}</span>
            <div className="text-right">
              <div className="metric-value text-lg">{metric.value}</div>
              {metric.change && (
                <div className={`text-xs ${metric.positive ? "text-amber" : "text-muted"}`}>
                  {metric.change}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
