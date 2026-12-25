"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import type { BriefingData } from "@/types";
import { AlertTriangle, CheckCircle, TrendingUp } from "lucide-react";

export default function BriefingPage() {
  const [briefing, setBriefing] = useState<BriefingData | null>(null);

  useEffect(() => {
    fetch("/api/briefing").then((r) => r.json()).then((d) => setBriefing(d.briefing));
  }, []);

  if (!briefing) {
    return (
      <AppLayout>
        <div className="flex h-96 items-center justify-center text-muted">Generating briefing...</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8">
          <div className="section-label">Daily Briefing</div>
          <h1 className="font-display text-3xl font-bold text-text">Supply Risk Briefing — {briefing.date}</h1>
        </div>

        {briefing.critical_alerts.length > 0 && (
          <div className="mb-6 rounded-card border border-risk-high/30 bg-risk-high/5 p-6">
            <div className="flex items-center gap-2 text-risk-high">
              <AlertTriangle size={18} /> <h2 className="font-display font-bold">Critical Alerts</h2>
            </div>
            <div className="mt-4 space-y-3">
              {briefing.critical_alerts.map((alert) => (
                <div key={alert.id} className="border-l-2 border-risk-high pl-4">
                  <p className="text-sm font-medium text-text">{alert.supplier_name} — {alert.title}</p>
                  <p className="text-xs text-muted">{alert.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="card mb-6 p-6">
          <h2 className="font-display text-lg font-bold text-text">Executive Summary</h2>
          {briefing.executive_summary.split("\n\n").map((p, i) => (
            <p key={i} className="mt-3 text-sm leading-relaxed text-muted">{p}</p>
          ))}
        </div>

        <div className="mb-6 grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <div className="flex items-center gap-2 text-risk-medium"><TrendingUp size={16} /> <h2 className="font-display font-bold text-text">Changed Risk Levels</h2></div>
            <div className="mt-4 space-y-2">
              {briefing.changed_risk_levels.map((change) => (
                <div key={change.supplier_name} className="flex items-center justify-between rounded border border-border bg-navy px-3 py-2 text-xs">
                  <span className="text-text">{change.supplier_name}</span>
                  <span><span className={`risk-${change.from}`}>{change.from}</span> → <span className={`risk-${change.to}`}>{change.to}</span></span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-display font-bold text-text">Action Items — Today</h2>
            <ul className="mt-4 space-y-2">
              {briefing.action_items.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-neon/10 text-[10px] text-neon">{i + 1}</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 text-neon"><CheckCircle size={16} /> <h2 className="font-display font-bold text-text">All Clear</h2></div>
          <div className="mt-4 grid gap-2 md:grid-cols-2">
            {briefing.all_clear.map((s) => (
              <div key={s} className="flex items-center gap-2 rounded border border-neon/20 bg-neon/5 px-3 py-2 text-xs text-text">
                <span className="pulse-dot h-1.5 w-1.5" /> {s}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
