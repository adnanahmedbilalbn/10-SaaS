"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Save, Key } from "lucide-react";

const API_FIELDS = [
  { key: "anthropic_key", label: "Anthropic API Key", desc: "Claude — candidate analysis & outreach writing" },
  { key: "proxycurl_key", label: "Proxycurl API Key", desc: "LinkedIn profile enrichment" },
  { key: "github_token", label: "GitHub Token", desc: "Developer profile analysis" },
  { key: "hunter_io_key", label: "Hunter.io API Key", desc: "Email finding" },
  { key: "perplexity_key", label: "Perplexity API Key", desc: "Candidate research" },
  { key: "resend_api_key", label: "Resend API Key", desc: "Outreach email sequences" },
  { key: "clearbit_key", label: "Clearbit API Key", desc: "Email enrichment" },
  { key: "crunchbase_key", label: "Crunchbase API Key", desc: "Company data" },
];

export default function IntegrationsPage() {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [values, setValues] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings/api-keys")
      .then((r) => r.json())
      .then((d) => setKeys(d.keys || {}));
  }, []);

  async function handleSave() {
    await fetch("/api/settings/api-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl p-8">
        <div className="flex items-center gap-3">
          <Key className="h-6 w-6 text-citrus" />
          <div>
            <h1 className="heading-display text-2xl font-bold text-text">API Keys</h1>
            <p className="text-sm text-muted">Connect external data sources and services</p>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          {API_FIELDS.map((field) => (
            <div key={field.key} className="card p-4">
              <label className="text-sm font-medium text-text">{field.label}</label>
              <p className="text-xs text-muted">{field.desc}</p>
              {keys[field.key] && (
                <p className="mt-1 text-xs text-citrus">Current: {keys[field.key]}</p>
              )}
              <input
                type="password"
                className="input-field mt-2"
                placeholder="Enter API key..."
                onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
              />
            </div>
          ))}
        </div>

        <button onClick={handleSave} className="btn-primary mt-6">
          <Save size={16} /> {saved ? "Saved!" : "Save API Keys"}
        </button>
      </div>
    </AppLayout>
  );
}
