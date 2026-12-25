"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import type { AlertConfig } from "@/types";
import { Bell, Mail, MessageSquare } from "lucide-react";

export default function AlertsPage() {
  const [config, setConfig] = useState<AlertConfig>({
    risk_score_increase: 10, news_events: true, weather_radius_km: 100,
    port_congestion: true, notify_email: true, notify_slack: false,
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/alerts").then((r) => r.json()).then((d) => { if (d.config) setConfig(d.config); });
  }, []);

  async function handleSave() {
    await fetch("/api/alerts", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold text-text">Alert Configuration</h1>
          <p className="text-sm text-muted">Configure when and how you receive risk notifications</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4"><Bell size={16} className="text-neon" /> <h2 className="font-display font-bold text-text">Trigger Conditions</h2></div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-muted">Risk score increases by (points)</label>
                <input type="number" className="input-field" value={config.risk_score_increase} onChange={(e) => setConfig({ ...config, risk_score_increase: +e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted">Weather event within (km)</label>
                <input type="number" className="input-field" value={config.weather_radius_km} onChange={(e) => setConfig({ ...config, weather_radius_km: +e.target.value })} />
              </div>
              {[
                { key: "news_events" as const, label: "New news event mentioning supplier country" },
                { key: "port_congestion" as const, label: "Port congestion on shipping route" },
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center gap-3 text-sm text-text">
                  <input type="checkbox" checked={config[key]} onChange={(e) => setConfig({ ...config, [key]: e.target.checked })} className="accent-[#39FF14]" />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-display font-bold text-text mb-4">Notification Channels</h2>
            <div className="space-y-4">
              <label className="flex items-center gap-3 rounded border border-border bg-navy p-4 text-sm text-text">
                <Mail size={16} className="text-neon" />
                <span className="flex-1">Email notifications</span>
                <input type="checkbox" checked={config.notify_email} onChange={(e) => setConfig({ ...config, notify_email: e.target.checked })} className="accent-[#39FF14]" />
              </label>
              <label className="flex items-center gap-3 rounded border border-border bg-navy p-4 text-sm text-text">
                <MessageSquare size={16} className="text-neon" />
                <span className="flex-1">Slack webhook</span>
                <input type="checkbox" checked={config.notify_slack} onChange={(e) => setConfig({ ...config, notify_slack: e.target.checked })} className="accent-[#39FF14]" />
              </label>
              <p className="text-xs text-muted">Configure your Slack webhook URL in API Keys settings.</p>
            </div>
          </div>
        </div>

        <button onClick={handleSave} className="btn-primary mt-6">
          {saved ? "Saved!" : "Save Alert Settings"}
        </button>
      </div>
    </AppLayout>
  );
}
