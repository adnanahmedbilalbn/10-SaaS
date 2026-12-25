"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import { formatCurrency } from "@/lib/mock-data";
import type { Account } from "@/types";
import { AlertTriangle, TrendingDown, Mail, RefreshCw } from "lucide-react";

export default function DashboardPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/accounts")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.accounts) setAccounts(d.accounts);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const currentMrr = accounts.reduce((s, a) => s + a.mrr, 0);
  const atRisk = accounts.filter((a) => a.risk_score >= 50);
  const highRisk = accounts.filter((a) => a.risk_score >= 70);
  const revenueAtRisk = atRisk.reduce((s, a) => s + a.mrr, 0);
  const avgHealth = accounts.length
    ? Math.round(accounts.reduce((s, a) => s + a.health_score, 0) / accounts.length)
    : 0;

  async function handleEmail(accountId: string) {
    const res = await fetch(`/api/generate-email/${accountId}`, { method: "POST" });
    const data = await res.json();
    if (data.subject) {
      alert(`Generated email:\n\nSubject: ${data.subject}\n\n${data.body}`);
    }
  }

  async function handleRecalculate() {
    const res = await fetch("/api/calculate-risks", { method: "POST" });
    const data = await res.json();
    if (data.accounts) setAccounts(data.accounts);
  }

  const metrics = [
    { label: "Current MRR", value: formatCurrency(currentMrr), color: "text-ink" },
    { label: "Predicted MRR (30d)", value: formatCurrency(Math.round(currentMrr * 0.938)), sub: "↓6.2%", color: "text-accent" },
    { label: "Customers at Risk", value: String(atRisk.length), badge: true },
    { label: "High Risk (>70%)", value: String(highRisk.length), urgent: true },
    { label: "Revenue at Risk", value: formatCurrency(revenueAtRisk), color: "text-accent" },
    { label: "Avg Health Score", value: `${avgHealth}/100`, color: "text-safe" },
  ];

  const todayAlerts = [
    { type: "new", text: "NovaTech Solutions entered danger zone (89% risk)", time: "2h ago" },
    { type: "improved", text: "PulseHQ risk dropped 15 points to 12%", time: "4h ago" },
    { type: "renewal", text: "MetricFlow renewal in 28 days — 71% risk", time: "6h ago" },
  ];

  return (
    <AppLayout>
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-ink">Revenue War Room</h1>
            <p className="text-sm text-muted">Daily churn risk briefing · {new Date().toLocaleDateString()}</p>
          </div>
          <button
            onClick={handleRecalculate}
            className="btn-secondary gap-2 text-sm"
          >
            <RefreshCw size={14} /> Recalculate risks
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {metrics.map((m) => (
            <div key={m.label} className="card p-4">
              <div className="text-xs text-muted">{m.label}</div>
              <div className={`metric-value mt-1 ${m.color || ""}`}>
                {m.value}
                {m.sub && <span className="ml-1 text-sm text-accent">{m.sub}</span>}
              </div>
              {m.urgent && (
                <span className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-accent">
                  <AlertTriangle size={10} /> URGENT
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="card overflow-hidden">
            <div className="border-b border-border px-4 py-3">
              <h2 className="font-semibold text-ink">Risk Leaderboard</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted">
                    <th className="px-4 py-3">Company</th>
                    <th className="px-4 py-3">Health</th>
                    <th className="px-4 py-3">Risk</th>
                    <th className="px-4 py-3">MRR</th>
                    <th className="px-4 py-3">Last Login</th>
                    <th className="px-4 py-3">Tickets</th>
                    <th className="px-4 py-3">Trend</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={8} className="px-4 py-8 text-center text-muted">Loading...</td></tr>
                  ) : (
                    accounts.map((a) => (
                      <tr key={a.id} className={`data-table-row risk-${a.risk_level}`}>
                        <td className="px-4 py-3">
                          <Link href={`/account/${a.id}`} className="font-medium text-ink hover:text-accent">
                            {a.company}
                          </Link>
                        </td>
                        <td className="px-4 py-3 font-mono">{a.health_score}</td>
                        <td className="px-4 py-3">
                          <span className={`font-mono font-bold ${a.risk_score >= 70 ? "text-accent" : a.risk_score >= 50 ? "text-accent-muted" : "text-safe"}`}>
                            {a.risk_score}%
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono">{formatCurrency(a.mrr)}</td>
                        <td className="px-4 py-3 font-mono text-muted">{a.days_since_login}d</td>
                        <td className="px-4 py-3 font-mono">{a.open_tickets}</td>
                        <td className="px-4 py-3">
                          {a.trend === "down" ? (
                            <TrendingDown size={14} className="text-accent" />
                          ) : a.trend === "up" ? (
                            <span className="text-safe">↑</span>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleEmail(a.id)}
                            className="btn-primary px-3 py-1.5 text-xs"
                          >
                            <Mail size={12} /> Email Now
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="border-b border-border px-4 py-3">
              <h2 className="font-semibold text-ink">Today&apos;s Alerts</h2>
            </div>
            <div className="space-y-3 p-4">
              {todayAlerts.map((alert, i) => (
                <div
                  key={i}
                  className={`rounded-card border border-border p-3 ${
                    alert.type === "new" ? "border-l-2 border-l-accent" :
                    alert.type === "improved" ? "border-l-2 border-l-safe" :
                    "border-l-2 border-l-accent-muted"
                  }`}
                >
                  <p className="text-sm text-ink">{alert.text}</p>
                  <p className="mt-1 font-mono text-[10px] text-muted">{alert.time}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
