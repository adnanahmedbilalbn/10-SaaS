"use client";

import type { Supplier } from "@/types";

const MAP_PATH = "M50,30 L120,25 L180,35 L220,50 L250,80 L240,120 L200,150 L150,160 L100,155 L60,140 L40,100 L45,60 Z";

export function WorldMap({ suppliers }: { suppliers: Supplier[] }) {
  const riskColor = (level: string) =>
    level === "high" ? "#FF4500" : level === "medium" ? "#FFB347" : "#39FF14";

  return (
    <div className="relative h-full min-h-[400px] overflow-hidden rounded-card border border-border bg-navy terminal-scan">
      <svg viewBox="0 0 500 250" className="h-full w-full opacity-30">
        <path d={MAP_PATH} fill="#111E35" stroke="#1A2E48" strokeWidth="1" />
        <path d="M60,80 L100,70 L130,90 L90,100 Z" fill="#111E35" stroke="#1A2E48" strokeWidth="0.5" />
        <path d="M150,60 L200,55 L220,80 L180,90 Z" fill="#111E35" stroke="#1A2E48" strokeWidth="0.5" />
        <path d="M250,100 L300,90 L320,120 L270,130 Z" fill="#111E35" stroke="#1A2E48" strokeWidth="0.5" />
      </svg>

      {suppliers.map((s) => {
        const x = ((s.lng + 180) / 360) * 480 + 10;
        const y = ((90 - s.lat) / 180) * 220 + 15;
        return (
          <div
            key={s.id}
            className="absolute group"
            style={{ left: `${(x / 500) * 100}%`, top: `${(y / 250) * 100}%` }}
          >
            <div className="relative">
              <span
                className="absolute -inset-2 animate-pulse-dot rounded-full opacity-40"
                style={{ backgroundColor: riskColor(s.risk_level) }}
              />
              <span
                className="relative block h-3 w-3 rounded-full border border-navy"
                style={{ backgroundColor: riskColor(s.risk_level) }}
              />
            </div>
            <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded border border-border bg-surface px-2 py-1 text-[10px] text-text group-hover:block">
              {s.name} — {s.risk_level.toUpperCase()}
            </div>
          </div>
        );
      })}

      <div className="absolute bottom-3 left-3 flex gap-4 text-[10px]">
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-risk-low" /> Low</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-risk-medium" /> Medium</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-risk-high" /> High</span>
      </div>

      <div className="absolute right-3 top-3 flex items-center gap-2 text-[10px] text-neon">
        <span className="pulse-dot" /> LIVE
      </div>
    </div>
  );
}
