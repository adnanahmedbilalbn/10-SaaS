import type { DashboardMetrics } from "@/types";
import { MessageSquare, Star, Brain, AlertCircle, Reply } from "lucide-react";

export function MetricCards({ metrics }: { metrics: DashboardMetrics }) {
  const cards = [
    { label: "Reviews This Month", value: metrics.totalReviewsThisMonth.toString(), icon: MessageSquare, color: "text-text" },
    {
      label: "Avg Rating",
      value: metrics.avgRating.toFixed(1),
      sub: metrics.ratingChange !== 0 ? `${metrics.ratingChange > 0 ? "↑" : "↓"}${Math.abs(metrics.ratingChange)} from last month` : undefined,
      icon: Star,
      color: metrics.ratingChange >= 0 ? "text-positive" : "text-coral",
    },
    { label: "Sentiment Score", value: `${metrics.sentimentScore}/100`, icon: Brain, color: "text-text" },
    { label: "Open Issues", value: metrics.openIssues.toString(), icon: AlertCircle, color: "text-coral" },
    {
      label: "Response Rate",
      value: `${metrics.responseRate}%`,
      icon: Reply,
      color: metrics.responseRate < 50 ? "text-coral" : "text-positive",
      alert: metrics.responseRate < 50,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((c) => (
        <div key={c.label} className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">{c.label}</span>
            <c.icon size={16} className={c.color} />
          </div>
          <div className={`metric-value mt-2 text-2xl font-bold ${c.color}`}>
            {c.value}
          </div>
          {c.sub && <div className="mt-1 text-xs text-muted">{c.sub}</div>}
          {c.alert && <div className="mt-1 text-xs text-coral">Low — respond to more reviews</div>}
        </div>
      ))}
    </div>
  );
}
