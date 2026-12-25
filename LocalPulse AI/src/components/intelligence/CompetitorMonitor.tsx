"use client";

import { useEffect, useState } from "react";
import type { Competitor } from "@/types";
import { AlertTriangle, Star } from "lucide-react";

export function CompetitorMonitor() {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);

  useEffect(() => {
    fetch("/api/intelligence")
      .then((r) => r.json())
      .then((data) => {
        if (data.competitors) setCompetitors(data.competitors);
      })
      .catch(() => setCompetitors([]));
  }, []);

  return (
    <div className="business-card">
      <h2 className="font-display text-lg font-semibold text-text">Competitor Monitor</h2>
      <p className="mt-1 text-sm text-muted">5 nearest competitors — recent activity and ratings</p>

      <div className="mt-4 space-y-3">
        {competitors.map((comp) => (
          <div key={comp.id} className="rounded-card border border-border bg-dusk p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-text">{comp.name}</h3>
                <span className="text-xs text-muted">{comp.distance} away</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-muted">
                  Them: <Star size={10} className="inline fill-amber text-amber" /> {comp.avg_rating}
                </span>
                <span className="text-amber">
                  You: <Star size={10} className="inline fill-amber text-amber" /> {comp.your_rating}
                </span>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted">{comp.recent_activity}</p>
            {comp.alert && (
              <div className="mt-2 flex items-start gap-2 rounded-card bg-amber/5 p-2">
                <AlertTriangle size={12} className="mt-0.5 shrink-0 text-amber" />
                <p className="text-xs text-text">{comp.alert}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
