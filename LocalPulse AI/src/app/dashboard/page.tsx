"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { WeatherWidget } from "@/components/dashboard/WeatherWidget";
import { PriorityActions } from "@/components/dashboard/PriorityActions";
import { WeekMetrics } from "@/components/dashboard/WeekMetrics";
import { PerformanceChart } from "@/components/dashboard/PerformanceChart";
import type { DashboardData } from "@/types";
import { Sun } from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData);
  }, []);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <AppLayout>
      <div className="p-4 md:p-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted">
              <Sun size={14} className="text-amber" />
              {today}
            </div>
            <h1 className="mt-1 font-display text-3xl font-bold text-text">
              {data?.greeting || "Today's Briefing"}
            </h1>
            <p className="mt-1 text-muted">Here&apos;s what needs your attention today.</p>
          </div>
          {data && <WeatherWidget weather={data.weather} />}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {data && <PriorityActions actions={data.priorities} />}
          </div>
          <div>
            {data && <WeekMetrics metrics={data.week_metrics} />}
          </div>
        </div>

        <div className="mt-6">
          <PerformanceChart />
        </div>
      </div>
    </AppLayout>
  );
}
