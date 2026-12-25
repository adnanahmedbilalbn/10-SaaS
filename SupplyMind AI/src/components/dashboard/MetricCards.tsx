"use client";

interface Metrics {
  overallRiskScore: number;
  highRiskSuppliers: number;
  alertsThisWeek: number;
  suppliersWithoutAlternative: number;
}

export function MetricCards({ metrics }: { metrics: Metrics }) {
  const scoreColor =
    metrics.overallRiskScore >= 70 ? "text-risk-high" :
    metrics.overallRiskScore >= 40 ? "text-risk-medium" : "text-risk-low";

  const cards = [
    { label: "Overall Supply Risk Score", value: `${metrics.overallRiskScore}/100`, color: scoreColor },
    { label: "High Risk Suppliers", value: String(metrics.highRiskSuppliers), color: "text-risk-high" },
    { label: "Alerts This Week", value: String(metrics.alertsThisWeek), color: "text-text" },
    { label: "No Alternative Supplier", value: String(metrics.suppliersWithoutAlternative), color: "text-risk-medium" },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="container-label">
          <p className="text-[10px] uppercase tracking-wider text-muted">{card.label}</p>
          <p className={`mt-1 font-display text-3xl font-bold ${card.color}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
}
