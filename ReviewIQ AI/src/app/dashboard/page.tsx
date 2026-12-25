"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { TrendChart } from "@/components/dashboard/TrendChart";
import { MetricCards } from "@/components/dashboard/MetricCards";
import { TopicCloud } from "@/components/dashboard/TopicCloud";
import { AlertTriangle } from "lucide-react";
import type { DashboardMetrics, ChartDataPoint, TopicCloudItem, TopicCluster } from "@/types";

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [topicCloud, setTopicCloud] = useState<TopicCloudItem[]>([]);
  const [clusters, setClusters] = useState<TopicCluster[]>([]);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => {
        setMetrics(d.metrics);
        setChartData(d.chartData);
        setTopicCloud(d.topicCloud);
        setClusters(d.clusters);
      });
  }, []);

  const alertCluster = clusters.find((c) => c.trend_percent > 100);

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text">Dashboard</h1>
          <p className="text-sm text-muted">Product intelligence overview for FlowApp</p>
        </div>

        {metrics && <MetricCards metrics={metrics} />}

        {alertCluster && (
          <div className="mt-6 flex items-start gap-3 rounded-card border border-coral/30 bg-coral/5 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-coral" />
            <div>
              <p className="font-semibold text-coral">Version Correlation Alert</p>
              <p className="mt-1 text-sm text-text">
                {alertCluster.version_correlation}
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <TrendChart data={chartData} />
          </div>
          <div>
            <TopicCloud items={topicCloud} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
