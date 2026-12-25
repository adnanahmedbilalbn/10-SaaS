"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Link2, Check, Loader2, Smartphone, Play, Star, ShoppingBag, FileSpreadsheet } from "lucide-react";
import type { ConnectedSource } from "@/types";

const SOURCE_ICONS: Record<string, typeof Smartphone> = {
  app_store: Smartphone,
  google_play: Play,
  g2: Star,
  capterra: Star,
  trustpilot: Star,
  amazon: ShoppingBag,
  csv: FileSpreadsheet,
};

export default function ConnectPage() {
  const [sources, setSources] = useState<ConnectedSource[]>([]);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [showKeyInput, setShowKeyInput] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/connect").then((r) => r.json()).then((d) => setSources(d.sources || []));
  }, []);

  async function handleConnect(source: string) {
    setConnecting(source);
    const res = await fetch("/api/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source, api_key: apiKey }),
    });
    const data = await res.json();
    if (data.source) {
      setSources((prev) => prev.map((s) => (s.source === source ? data.source : s)));
      setSyncing(source);
      setTimeout(() => setSyncing(null), 3000);
    }
    setConnecting(null);
    setShowKeyInput(null);
    setApiKey("");
  }

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8">
          <div className="flex items-center gap-2"><Link2 size={20} className="text-coral" /></div>
          <h1 className="text-2xl font-bold text-text">Connect Sources</h1>
          <p className="text-sm text-muted">Link your review platforms to start analyzing feedback</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sources.map((src) => {
            const Icon = SOURCE_ICONS[src.source] || Link2;
            return (
              <div key={src.source} className={`card p-6 ${src.connected ? "border-positive/30" : ""}`}>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-card bg-coral/10">
                    <Icon size={20} className="text-coral" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-text">{src.name}</h3>
                    {src.connected && (
                      <span className="text-xs text-positive">{src.review_count.toLocaleString()} reviews</span>
                    )}
                  </div>
                </div>

                {showKeyInput === src.source && (
                  <input
                    className="input-field mt-4"
                    placeholder="Enter API key"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                )}

                {syncing === src.source ? (
                  <div className="mt-4 flex items-center gap-2 text-sm text-coral">
                    <Loader2 size={16} className="animate-spin" />
                    Analyzing {src.review_count.toLocaleString()} reviews...
                  </div>
                ) : src.connected ? (
                  <div className="mt-4 flex items-center gap-2 text-sm text-positive">
                    <Check size={16} /> Connected · Last sync {src.last_sync ? new Date(src.last_sync).toLocaleDateString() : "never"}
                  </div>
                ) : (
                  <button
                    onClick={() => showKeyInput === src.source ? handleConnect(src.source) : setShowKeyInput(src.source)}
                    disabled={connecting === src.source}
                    className="btn-primary mt-4 w-full text-sm"
                  >
                    {connecting === src.source ? "Connecting..." : showKeyInput === src.source ? "Test & Connect" : "Connect"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
