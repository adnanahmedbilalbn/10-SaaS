"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { MetricCards } from "@/components/dashboard/MetricCards";
import { WorldMap } from "@/components/dashboard/WorldMap";
import { RiskFeed } from "@/components/dashboard/RiskFeed";
import type { Supplier, RiskEvent } from "@/types";

export default function DashboardPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [events, setEvents] = useState<RiskEvent[]>([]);
  const [metrics, setMetrics] = useState({
    overallRiskScore: 0, highRiskSuppliers: 0, alertsThisWeek: 0, suppliersWithoutAlternative: 0,
  });

  useEffect(() => {
    fetch("/api/suppliers").then((r) => r.json()).then((d) => {
      setSuppliers(d.suppliers || []);
      if (d.metrics) setMetrics(d.metrics);
    });
    fetch("/api/suppliers?events=true").then((r) => r.json()).then((d) => setEvents(d.events || []));
  }, []);

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-text">Risk Dashboard</h1>
            <p className="text-sm text-muted">Real-time supply chain risk monitoring</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-neon">
            <span className="pulse-dot" /> All systems monitoring
          </div>
        </div>

        <MetricCards metrics={metrics} />

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <WorldMap suppliers={suppliers} />
          </div>
          <div className="h-[400px]">
            <RiskFeed events={events} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
