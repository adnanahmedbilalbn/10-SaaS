"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import type { AnalyticsData } from "@/types";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid,
} from "recharts";

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then((d) => setAnalytics(d.analytics));
  }, []);

  if (!analytics) {
    return (
      <AppLayout>
        <div className="p-8 text-muted">Loading analytics...</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-8">
        <h1 className="heading-display text-3xl font-bold text-text">Outreach Analytics</h1>
        <p className="mt-1 text-sm text-muted">Email performance and sourcing effectiveness</p>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {[
            { label: "Emails Sent", value: analytics.emails_sent },
            { label: "Opened", value: analytics.emails_opened },
            { label: "Replied", value: analytics.emails_replied },
            { label: "Reply Rate", value: `${analytics.reply_rate}%` },
          ].map((m) => (
            <div key={m.label} className="card p-5">
              <div className="text-xs text-muted">{m.label}</div>
              <div className="metric-value mt-2 text-3xl font-bold text-citrus">{m.value}</div>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div className="card p-6">
            <h3 className="font-semibold text-text">Weekly Trend</h3>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.weekly_trend}>
                  <CartesianGrid stroke="#333" strokeDasharray="3 3" />
                  <XAxis dataKey="date" stroke="#737373" fontSize={12} />
                  <YAxis stroke="#737373" fontSize={12} />
                  <Tooltip contentStyle={{ background: "#1E1E1E", border: "1px solid #333" }} />
                  <Line type="monotone" dataKey="sent" stroke="#737373" strokeWidth={2} name="Sent" />
                  <Line type="monotone" dataKey="replied" stroke="#F59E0B" strokeWidth={2} name="Replied" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-text">Source Effectiveness</h3>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.source_effectiveness}>
                  <XAxis dataKey="source" stroke="#737373" fontSize={12} />
                  <YAxis stroke="#737373" fontSize={12} />
                  <Tooltip contentStyle={{ background: "#1E1E1E", border: "1px solid #333" }} />
                  <Bar dataKey="reply_rate" fill="#F59E0B" name="Reply Rate %" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="card p-6">
            <h3 className="font-semibold text-text">Best-Performing Outreach Patterns</h3>
            <div className="mt-4 space-y-3">
              {analytics.best_patterns.map((p) => (
                <div key={p.pattern} className="flex items-center justify-between">
                  <span className="text-sm text-muted">{p.pattern}</span>
                  <span className="metric-value text-sm font-bold text-citrus">{p.reply_rate}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-text">Best Day/Time to Send</h3>
            <div className="mt-4 space-y-3">
              {analytics.best_send_times.map((t) => (
                <div key={`${t.day}-${t.hour}`} className="flex items-center justify-between">
                  <span className="text-sm text-muted">{t.day} at {t.hour}:00</span>
                  <span className="metric-value text-sm font-bold text-citrus">{t.reply_rate}% reply rate</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
