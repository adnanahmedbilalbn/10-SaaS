"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { formatCurrency } from "@/lib/mock-data";
import type { ForecastData } from "@/types";
import { SimpleBarChart, SimpleLineChart } from "@/components/landing/Animations";

export default function ForecastPage() {
  const [data, setData] = useState<ForecastData | null>(null);

  useEffect(() => {
    fetch("/api/forecast")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return (
      <AppLayout>
        <div className="flex h-64 items-center justify-center text-muted">Loading forecast...</div>
      </AppLayout>
    );
  }

  const predictions = [
    { period: "30 days", value: data.predicted_30, change: ((data.predicted_30 - data.current_mrr) / data.current_mrr * 100).toFixed(1) },
    { period: "60 days", value: data.predicted_60, change: ((data.predicted_60 - data.current_mrr) / data.current_mrr * 100).toFixed(1) },
    { period: "90 days", value: data.predicted_90, change: ((data.predicted_90 - data.current_mrr) / data.current_mrr * 100).toFixed(1) },
  ];

  const waterfallData = data.waterfall.map((w) => ({
    label: w.month,
    mrr: w.mrr,
    at_risk: w.at_risk,
  }));

  const scenarioData = [
    { label: "Current", value: data.current_mrr },
    { label: "No action", value: data.predicted_90 },
    { label: "50% saved", value: data.saved_scenario_mrr },
  ];

  return (
    <AppLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold text-ink">MRR Forecast</h1>
        <p className="mt-1 text-sm text-muted">Revenue predictions and scenario modeling</p>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <div className="card p-4">
            <div className="text-xs text-muted">Current MRR</div>
            <div className="metric-value">{formatCurrency(data.current_mrr)}</div>
          </div>
          {predictions.map((p) => (
            <div key={p.period} className="card p-4">
              <div className="text-xs text-muted">{p.period}</div>
              <div className="metric-value text-accent">{formatCurrency(p.value)}</div>
              <div className="font-mono text-xs text-accent">{p.change}%</div>
            </div>
          ))}
        </div>

        <div className="mt-6 card p-6">
          <h2 className="mb-4 font-semibold text-ink">MRR at Risk Waterfall</h2>
          <SimpleBarChart
            data={waterfallData}
            keys={["mrr", "at_risk"]}
            colors={["#FFB347", "#FF4500"]}
            height={300}
          />
          <div className="mt-2 flex gap-4 text-xs text-muted">
            <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded bg-safe" /> Projected MRR</span>
            <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded bg-accent" /> At Risk</span>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <h2 className="mb-2 font-semibold text-ink">Scenario: Save 50% of at-risk</h2>
            <p className="text-sm text-muted">
              If your CS team saves half of at-risk accounts, projected MRR grows to{" "}
              <span className="font-mono font-bold text-safe">{formatCurrency(data.saved_scenario_mrr)}</span>
            </p>
            <SimpleLineChart data={scenarioData} height={200} color="#FF4500" />
          </div>

          <div className="card p-6">
            <h2 className="mb-4 font-semibold text-ink">Churn by segment</h2>
            <div className="space-y-3">
              {data.cohorts.map((c) => (
                <div key={c.segment}>
                  <div className="flex justify-between text-sm">
                    <span className="text-ink">{c.segment}</span>
                    <span className="font-mono text-accent">{c.churn_rate}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-border">
                    <div className="h-full bg-accent" style={{ width: `${c.churn_rate * 5}%` }} />
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-muted">{c.count} accounts</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
