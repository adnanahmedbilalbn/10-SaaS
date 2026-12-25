"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Key, Eye, EyeOff } from "lucide-react";

const API_KEY_FIELDS = [
  { key: "anthropic_key", label: "Anthropic API Key", desc: "Claude — risk analysis and recommendations" },
  { key: "perplexity_key", label: "Perplexity Sonar API Key", desc: "Real-time web intelligence and alternative supplier search" },
  { key: "newsapi_key", label: "NewsAPI Key", desc: "Global news monitoring for supplier countries" },
  { key: "flexport_key", label: "Flexport API Key", desc: "Shipping rates and logistics data" },
  { key: "marine_traffic_key", label: "MarineTraffic API Key", desc: "Vessel tracking (free tier available)" },
  { key: "slack_webhook_url", label: "Slack Webhook URL", desc: "Real-time alert notifications" },
  { key: "resend_api_key", label: "Resend API Key", desc: "Daily briefing and alert emails" },
];

export default function IntegrationsPage() {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings/api-keys").then((r) => r.json()).then((d) => setKeys(d.keys || {}));
  }, []);

  async function handleSave() {
    await fetch("/api/settings/api-keys", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(keys),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8">
          <div className="flex items-center gap-2"><Key size={20} className="text-neon" /></div>
          <h1 className="font-display text-2xl font-bold text-text">API Keys & Integrations</h1>
          <p className="text-sm text-muted">Configure external APIs for monitoring and alerts. Keys are stored securely per account.</p>
        </div>

        <div className="space-y-4">
          {API_KEY_FIELDS.map(({ key, label, desc }) => (
            <div key={key} className="card p-4">
              <label className="block text-sm font-medium text-text">{label}</label>
              <p className="mb-2 text-xs text-muted">{desc}</p>
              <div className="relative">
                <input
                  type={visible[key] ? "text" : "password"}
                  className="input-field pr-10"
                  placeholder={`Enter ${label}`}
                  value={keys[key] || ""}
                  onChange={(e) => setKeys({ ...keys, [key]: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setVisible({ ...visible, [key]: !visible[key] })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-text"
                >
                  {visible[key] ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          ))}
        </div>

        <button onClick={handleSave} className="btn-primary mt-6">{saved ? "Saved!" : "Save API Keys"}</button>
      </div>
    </AppLayout>
  );
}
