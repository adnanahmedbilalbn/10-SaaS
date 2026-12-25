"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Loader2, Save, Eye, EyeOff } from "lucide-react";

const keyFields = [
  { key: "anthropic_key", label: "Anthropic API Key", desc: "Claude API for document generation and clause assistance" },
  { key: "docusign_integration_key", label: "DocuSign Integration Key", desc: "E-signature workflow integration" },
  { key: "docusign_account_id", label: "DocuSign Account ID", desc: "Your DocuSign account identifier" },
  { key: "courtlistener_token", label: "Courtlistener API Token", desc: "Free case law search (5.5M opinions)" },
  { key: "resend_api_key", label: "Resend API Key", desc: "Email delivery for documents and notifications" },
  { key: "stripe_secret", label: "Stripe Secret Key", desc: "Optional — for custom billing integrations" },
];

export default function IntegrationsPage() {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [visible, setVisible] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/settings/api-keys")
      .then((r) => r.json())
      .then((d) => {
        setKeys(d.keys || {});
        setLoading(false);
      });
  }, []);

  async function handleSave() {
    setSaving(true);
    await fetch("/api/settings/api-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keys }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="flex h-96 items-center justify-center">
          <Loader2 className="animate-spin text-gold" size={32} />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-8">
        <h1 className="font-serif text-3xl font-semibold text-parchment">API Settings</h1>
        <p className="mt-1 text-muted">Configure your integration keys. Stored securely per account.</p>

        <div className="disclaimer-banner mt-6">
          Keys set here override environment defaults. Leave blank to use server-level configuration from .env
        </div>

        <div className="mt-8 max-w-2xl space-y-6">
          {keyFields.map(({ key, label, desc }) => (
            <div key={key} className="card p-5">
              <label className="block font-medium text-parchment">{label}</label>
              <p className="mt-1 text-xs text-muted">{desc}</p>
              <div className="relative mt-3">
                <input
                  type={visible[key] ? "text" : "password"}
                  className="input-field pr-10 font-mono text-xs"
                  placeholder="sk-..."
                  value={keys[key] || ""}
                  onChange={(e) => setKeys({ ...keys, [key]: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setVisible({ ...visible, [key]: !visible[key] })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-gold"
                >
                  {visible[key] ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          ))}
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary mt-8 gap-2">
          {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          {saved ? "Saved!" : "Save API Keys"}
        </button>
      </div>
    </AppLayout>
  );
}
