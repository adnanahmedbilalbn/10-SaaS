"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { TopBar } from "@/components/Sidebar";
import { SuccessState } from "@/components/SuccessState";
import { Check, Key, Linkedin, Twitter, Bot } from "lucide-react";

type IntegrationField = {
  key: string;
  label: string;
  placeholder: string;
  icon: typeof Key;
  description: string;
};

const fields: IntegrationField[] = [
  {
    key: "anthropic_api_key",
    label: "Anthropic API Key",
    placeholder: "sk-ant-...",
    icon: Bot,
    description: "Powers Voice DNA analysis and draft generation with Claude",
  },
  {
    key: "linkedin_access_token",
    label: "LinkedIn Access Token",
    placeholder: "Your LinkedIn OAuth token",
    icon: Linkedin,
    description: "Publish and schedule posts to your LinkedIn profile",
  },
  {
    key: "linkedin_client_id",
    label: "LinkedIn Client ID",
    placeholder: "Optional — for OAuth refresh",
    icon: Linkedin,
    description: "From your LinkedIn Developer app",
  },
  {
    key: "twitter_bearer_token",
    label: "X / Twitter Bearer Token",
    placeholder: "Your Twitter API bearer token",
    icon: Twitter,
    description: "Publish posts to your X account",
  },
];

export default function IntegrationsPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/settings/integrations")
      .then((r) => r.json())
      .then((d) => setStatus(d.integrations || {}));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch("/api/settings/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save");
        return;
      }
      setSaved(true);
      setValues({});
      const statusRes = await fetch("/api/settings/integrations");
      const statusData = await statusRes.json();
      setStatus(statusData.integrations || {});
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <TopBar title="API Integrations" subtitle="Connect your own AI and social accounts" />

      <div className="mx-auto max-w-3xl p-8">
        <div className="mb-8 rounded-2xl border border-line bg-card p-6">
          <h2 className="mb-2 text-lg font-semibold text-ink">Your keys, your voice</h2>
          <p className="text-sm leading-relaxed text-muted">
            GhostWriter uses your personal API keys — never shared. Claude writes in your voice,
            LinkedIn and X publish from your accounts. Keys are stored encrypted in production.
          </p>
        </div>

        {saved && (
          <div className="mb-6">
            <SuccessState message="Integrations saved successfully." />
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm text-accent">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {fields.map((field) => {
            const Icon = field.icon;
            const connected = status[field.key.replace("_api_key", "").replace("_access_token", "").replace("_bearer_token", "").replace("_client_id", "")] ||
              status.anthropic && field.key.includes("anthropic") ||
              status.linkedin && field.key.includes("linkedin") ||
              status.twitter && field.key.includes("twitter");

            return (
              <div key={field.key} className="card-hover rounded-2xl border border-line bg-card p-6">
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft">
                      <Icon size={18} className="text-accent" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-ink">{field.label}</h3>
                      <p className="text-xs text-muted">{field.description}</p>
                    </div>
                  </div>
                  {(field.key === "anthropic_api_key" && status.anthropic) ||
                  (field.key === "linkedin_access_token" && status.linkedin) ||
                  (field.key === "twitter_bearer_token" && status.twitter) ? (
                    <span className="flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
                      <Check size={12} /> Connected
                    </span>
                  ) : null}
                </div>
                <input
                  type="password"
                  className="input-field font-mono text-xs"
                  placeholder={field.placeholder}
                  value={values[field.key] || ""}
                  onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                />
              </div>
            );
          })}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
            {loading ? "Saving..." : "Save integrations"}
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
