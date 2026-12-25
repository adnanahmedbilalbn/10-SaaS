"use client";

import { useEffect, useState } from "react";
import type { NeighborhoodInsight } from "@/types";
import { Users, Calendar } from "lucide-react";

export function NeighborhoodIntel() {
  const [insights, setInsights] = useState<NeighborhoodInsight[]>([]);

  useEffect(() => {
    fetch("/api/intelligence")
      .then((r) => r.json())
      .then((data) => {
        if (data.neighborhood) setInsights(data.neighborhood);
      })
      .catch(() => setInsights([]));
  }, []);

  return (
    <div className="business-card">
      <h2 className="font-display text-lg font-semibold text-text">Neighborhood Intelligence</h2>
      <p className="mt-1 text-sm text-muted">Demographics and local events near your business</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {insights.map((insight, i) => (
          <div key={i} className="rounded-card border border-border bg-dusk p-4">
            <div className="flex items-center gap-2">
              {insight.type === "demographic" ? (
                <Users size={14} className="text-amber" />
              ) : (
                <Calendar size={14} className="text-amber" />
              )}
              <h3 className="text-sm font-semibold text-text">{insight.title}</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">{insight.description}</p>
            {insight.action && (
              <p className="mt-2 text-xs font-semibold text-amber">{insight.action}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
