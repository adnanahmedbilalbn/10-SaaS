"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Key, Save, Eye, EyeOff } from "lucide-react";

const integrations = [
  { key: "stripe_secret", label: "Stripe Secret Key", placeholder: "sk_live_..." },
  { key: "segment_write_key", label: "Segment Write Key", placeholder: "seg_..." },
  { key: "intercom_token", label: "Intercom Access Token", placeholder: "dG9r..." },
  { key: "slack_webhook", label: "Slack Webhook URL", placeholder: "https://hooks.slack.com/..." },
  { key: "hubspot_token", label: "HubSpot API Token", placeholder: "pat-..." },
  { key: "anthropic_key", label: "Anthropic API Key (Claude)", placeholder: "sk-ant-..." },
];

export default function IntegrationsPage() {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [values, setValues] = useState<Record<string, string>>({});
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings/api-keys")
      .then((r) => r.json())
      .then((d) => { if (d.keys) setKeys(d.keys); });
  }, []);

  async function handleSave() {
    await fetch("/api/settings/api-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl p-6">
        <div className="mb-6 flex items-center gap-3">
          <Key className="text-accent" size={24} />
          <div>
            <h1 className="text-2xl font-bold text-ink">API Keys & Integrations</h1>
            <p className="text-sm text-muted">Connect your data sources for churn prediction</p>
          </div>
        </div>

        <div className="space-y-4">
          {integrations.map(({ key, label, placeholder }) => (
            <div key={key} className="card p-4">
              <label className="mb-2 block text-sm font-medium text-ink">{label}</label>
              <div className="flex gap-2">
                <input
                  type={visible[key] ? "text" : "password"}
                  className="input-field font-mono text-xs"
                  placeholder={keys[key] || placeholder}
                  value={values[key] || ""}
                  onChange={(e) => setValues({ ...values, [key]: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setVisible({ ...visible, [key]: !visible[key] })}
                  className="btn-ghost px-3"
                >
                  {visible[key] ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {keys[key] && (
                <p className="mt-1 font-mono text-[10px] text-muted">Current: {keys[key]}</p>
              )}
            </div>
          ))}
        </div>

        <button onClick={handleSave} className="btn-primary mt-6 gap-2">
          <Save size={16} /> {saved ? "Saved!" : "Save API keys"}
        </button>
      </div>
    </AppLayout>
  );
}
