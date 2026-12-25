"use client";

import type { RiskEvent } from "@/types";
import { format } from "date-fns";

export function RiskFeed({ events }: { events: RiskEvent[] }) {
  const severityClass = (s: string) =>
    s === "high" ? "risk-high" : s === "medium" ? "risk-medium" : "risk-low";

  return (
    <div className="flex h-full flex-col rounded-card border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="font-display text-sm font-semibold text-text">Risk Feed</h3>
        <div className="flex items-center gap-1.5 text-[10px] text-neon">
          <span className="pulse-dot h-1.5 w-1.5" /> LIVE
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {events.length === 0 ? (
          <p className="p-4 text-sm text-muted">No risk events detected. All clear.</p>
        ) : (
          events.map((event) => (
            <div key={event.id} className="border-b border-border px-4 py-3 transition-colors hover:bg-neon/5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[10px] text-muted">
                    <span>{format(new Date(event.timestamp), "HH:mm")}</span>
                    <span className={`font-semibold uppercase ${severityClass(event.severity)}`}>
                      {event.severity}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs font-medium text-text">{event.supplier_name}</p>
                  <p className="mt-0.5 text-[11px] text-muted">{event.title}</p>
                </div>
                <span className="shrink-0 rounded bg-navy px-1.5 py-0.5 text-[9px] uppercase text-muted">
                  {event.type}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
