"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import type { AlertConfig } from "@/types";
import { Bell, Save } from "lucide-react";

export default function AlertsPage() {
  const [config, setConfig] = useState<AlertConfig>({
    new_high_risk: true,
    risk_change_threshold: 20,
    inactive_login_days: 30,
    renewal_risk_threshold: 60,
    slack_enabled: false,
    email_enabled: true,
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings/alerts")
      .then((r) => r.json())
      .then((d) => { if (d.config) setConfig(d.config); });
  }, []);

  async function handleSave() {
    await fetch("/api/settings/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const rules = [
    {
      key: "new_high_risk" as const,
      title: "New high-risk account",
      desc: "Immediate Slack alert when an account enters the danger zone (>70% risk)",
      type: "toggle" as const,
    },
    {
      key: "risk_change_threshold" as const,
      title: "Risk score change",
      desc: "Immediate alert when risk score changes by more than threshold points",
      type: "number" as const,
    },
    {
      key: "inactive_login_days" as const,
      title: "Reactivation opportunity",
      desc: "Alert when a previously inactive customer logs in after N+ days",
      type: "number" as const,
    },
    {
      key: "renewal_risk_threshold" as const,
      title: "Renewal + high risk",
      desc: "Weekly digest for renewals within 30 days where risk exceeds threshold",
      type: "number" as const,
    },
  ];

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl p-6">
        <div className="mb-6 flex items-center gap-3">
          <Bell className="text-accent" size={24} />
          <div>
            <h1 className="text-2xl font-bold text-ink">Alert Configuration</h1>
            <p className="text-sm text-muted">Configure Slack and email notifications for your CS team</p>
          </div>
        </div>

        <div className="mb-6 flex gap-4">
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={config.slack_enabled}
              onChange={(e) => setConfig({ ...config, slack_enabled: e.target.checked })}
              className="accent-accent"
            />
            Slack notifications
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={config.email_enabled}
              onChange={(e) => setConfig({ ...config, email_enabled: e.target.checked })}
              className="accent-accent"
            />
            Email notifications (Resend)
          </label>
        </div>

        <div className="space-y-4">
          {rules.map((rule) => (
            <div key={rule.key} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-medium text-ink">{rule.title}</h3>
                  <p className="mt-1 text-sm text-muted">{rule.desc}</p>
                </div>
                {rule.type === "toggle" ? (
                  <input
                    type="checkbox"
                    checked={config[rule.key] as boolean}
                    onChange={(e) => setConfig({ ...config, [rule.key]: e.target.checked })}
                    className="mt-1 accent-accent"
                  />
                ) : (
                  <input
                    type="number"
                    className="input-field w-20 text-center font-mono"
                    value={config[rule.key] as number}
                    onChange={(e) => setConfig({ ...config, [rule.key]: parseInt(e.target.value) || 0 })}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        <button onClick={handleSave} className="btn-primary mt-6 gap-2">
          <Save size={16} /> {saved ? "Saved!" : "Save alert settings"}
        </button>
      </div>
    </AppLayout>
  );
}
