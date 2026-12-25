"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import type { Supplier, AIAnalysis, AlternativeSupplier } from "@/types";
import { Search, ArrowLeft } from "lucide-react";
import Link from "next/link";

const TABS = ["Geopolitical", "Weather", "Financial", "Logistics", "AI Analysis"] as const;

export default function SupplierDetailPage({ params }: { params: { id: string } }) {
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [signals, setSignals] = useState<Record<string, unknown>>({});
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [alternatives, setAlternatives] = useState<AlternativeSupplier[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [loadingAlts, setLoadingAlts] = useState(false);

  useEffect(() => {
    fetch(`/api/suppliers/${params.id}`).then((r) => r.json()).then((d) => {
      setSupplier(d.supplier);
      setSignals(d.signals || {});
      setAnalysis(d.analysis);
    });
  }, [params.id]);

  async function findAlternatives() {
    setLoadingAlts(true);
    const res = await fetch(`/api/suppliers/${params.id}/alternatives`, { method: "POST" });
    const data = await res.json();
    setAlternatives(data.alternatives || []);
    setLoadingAlts(false);
  }

  if (!supplier) {
    return (
      <AppLayout>
        <div className="flex h-96 items-center justify-center text-muted">Loading supplier data...</div>
      </AppLayout>
    );
  }

  const riskColor = supplier.risk_level === "high" ? "text-risk-high" : supplier.risk_level === "medium" ? "text-risk-medium" : "text-neon";
  const tabData = activeTab === 0 ? signals.geopolitical : activeTab === 1 ? signals.weather : activeTab === 2 ? signals.financial : activeTab === 3 ? signals.logistics : null;

  return (
    <AppLayout>
      <div className="p-8">
        <Link href="/suppliers" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-neon">
          <ArrowLeft size={14} /> Back to Suppliers
        </Link>

        <div className="container-label mb-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="font-display text-2xl font-bold text-text">{supplier.name}</h1>
                <span className="pulse-dot" />
              </div>
              <p className="mt-1 text-sm text-muted">{supplier.city}, {supplier.country} · {supplier.category}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase text-muted">Risk Score</p>
              <p className={`font-display text-4xl font-bold ${riskColor}`}>{supplier.risk_score}</p>
              <p className={`text-xs uppercase ${riskColor}`}>{supplier.risk_level} risk</p>
            </div>
          </div>
        </div>

        <div className="mb-6 flex gap-1 border-b border-border">
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`px-4 py-2 text-xs font-medium transition-colors ${activeTab === i ? "border-b-2 border-neon text-neon" : "text-muted hover:text-text"}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="card p-6">
          {activeTab === 4 && analysis ? (
            <div className="space-y-4">
              <div><span className="text-xs text-muted">Overall Assessment</span><p className={`font-display text-lg font-bold ${riskColor}`}>{analysis.overall.toUpperCase()}</p><p className="mt-1 text-sm text-muted">{analysis.reasoning}</p></div>
              <div><span className="text-xs text-muted">Critical Factor</span><p className="text-sm text-text">{analysis.critical_factor}</p></div>
              <div className="grid grid-cols-3 gap-4">
                {[{ l: "30 days", v: analysis.disruption_30d }, { l: "60 days", v: analysis.disruption_60d }, { l: "90 days", v: analysis.disruption_90d }].map((d) => (
                  <div key={d.l} className="rounded border border-border bg-navy p-3"><p className="text-[10px] text-muted">{d.l}</p><p className="font-display text-lg font-bold text-text">{d.v}</p></div>
                ))}
              </div>
              <div><span className="text-xs text-muted">Mitigation Actions</span><ul className="mt-2 space-y-1">{analysis.mitigations.map((m) => <li key={m} className="text-sm text-text">→ {m}</li>)}</ul></div>
            </div>
          ) : (
            <div className="space-y-3">
              {(tabData as { title: string; detail: string; severity: string; date?: string }[] || []).map((item, i) => (
                <div key={i} className="rounded border border-border bg-navy p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-text">{item.title}</p>
                    <span className={`text-[10px] uppercase risk-${item.severity}`}>{item.severity}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted">{item.detail}</p>
                  {item.date && <p className="mt-1 text-[10px] text-muted">{item.date}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-text">Alternative Suppliers</h2>
            <button onClick={findAlternatives} disabled={loadingAlts} className="btn-primary text-sm">
              <Search size={14} /> {loadingAlts ? "Searching..." : "Find Alternatives"}
            </button>
          </div>
          {alternatives.length > 0 && (
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {alternatives.map((alt) => (
                <div key={alt.name} className="container-label">
                  <h3 className="font-display font-bold text-neon">{alt.name}</h3>
                  <p className="text-xs text-muted">{alt.country} · {alt.lead_time_weeks}wk lead time</p>
                  <p className="mt-2 text-xs text-text">{alt.relevance}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {alt.certifications.map((c) => <span key={c} className="rounded bg-navy px-1.5 py-0.5 text-[9px] text-muted">{c}</span>)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
