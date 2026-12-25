"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { InvestorMatch } from "@/types";
import { Search, Mail, Sparkles, Filter } from "lucide-react";

export default function InvestorsPage() {
  const [investors, setInvestors] = useState<InvestorMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [geoFilter, setGeoFilter] = useState("all");

  useEffect(() => {
    fetch("/api/investors")
      .then((r) => r.json())
      .then((data) => {
        setInvestors(data.investors || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function generateMatches() {
    setGenerating(true);
    const res = await fetch("/api/investors", { method: "POST" });
    const data = await res.json();
    if (data.investors) setInvestors(data.investors);
    setGenerating(false);
  }

  async function generateEmail(id: string) {
    const res = await fetch("/api/investors/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ investorId: id }),
    });
    const data = await res.json();
    if (data.email) {
      setInvestors(investors.map((inv) =>
        inv.id === id ? { ...inv, generated_email: data.email } : inv
      ));
    }
  }

  const filtered = investors.filter((inv) => {
    const matchSearch = !search || inv.name.toLowerCase().includes(search.toLowerCase()) || inv.fund.toLowerCase().includes(search.toLowerCase());
    const matchStage = stageFilter === "all" || inv.stage_focus.toLowerCase().includes(stageFilter);
    const matchGeo = geoFilter === "all" || inv.geography.toLowerCase() === geoFilter;
    return matchSearch && matchStage && matchGeo;
  });

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian">
        <p className="text-muted">Loading investors...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian">
      <div className="border-b border-border px-8 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-text">Your 50 Best-Matched Investors</h1>
            <p className="mt-1 text-sm text-muted">Thesis-aligned matching powered by Crunchbase + Perplexity</p>
          </div>
          {investors.length === 0 ? (
            <button onClick={generateMatches} disabled={generating} className="btn-primary">
              <Sparkles size={16} className={generating ? "animate-pulse" : ""} />
              {generating ? "Matching..." : "Generate Matches"}
            </button>
          ) : (
            <Link href="/outreach" className="btn-primary">Go to Outreach Hub</Link>
          )}
        </div>
      </div>

      {investors.length > 0 && (
        <div className="border-b border-border px-8 py-4">
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                className="input-field pl-10"
                placeholder="Search investors..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="input-field w-auto" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
              <option value="all">All Stages</option>
              <option value="pre-seed">Pre-seed</option>
              <option value="seed">Seed</option>
              <option value="series">Series A</option>
            </select>
            <select className="input-field w-auto" value={geoFilter} onChange={(e) => setGeoFilter(e.target.value)}>
              <option value="all">All Geography</option>
              <option value="us">US</option>
              <option value="eu">EU</option>
              <option value="global">Global</option>
            </select>
          </div>
        </div>
      )}

      <div className="p-8">
        {investors.length === 0 ? (
          <div className="card p-12 text-center">
            <Filter className="mx-auto h-12 w-12 text-muted" />
            <p className="mt-4 text-muted">Complete your intake and click Generate Matches to find your 50 best investors.</p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {filtered.map((inv) => (
              <div key={inv.id} className="card p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-text">{inv.name}</h3>
                    <p className="text-sm text-muted">{inv.fund} · {inv.stage_focus}</p>
                  </div>
                  <span className="font-display text-2xl font-bold text-signal">{inv.match_score}%</span>
                </div>
                <div className="match-bar mt-3">
                  <div className="match-bar-fill" style={{ width: `${inv.match_score}%` } as React.CSSProperties} />
                </div>
                <div className="mt-4">
                  <p className="text-xs font-medium text-signal mb-2">Why they match</p>
                  <ul className="space-y-1">
                    {inv.match_reasons.map((r, i) => (
                      <li key={i} className="text-sm text-muted flex items-start gap-2">
                        <span className="text-signal mt-1">·</span>{r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted mb-1">Recent investments</p>
                    {inv.recent_investments.slice(0, 2).map((inv2, i) => (
                      <p key={i} className="text-xs text-text">{inv2}</p>
                    ))}
                  </div>
                  <div>
                    <p className="text-xs text-muted mb-1">Public statements</p>
                    <p className="text-xs text-text italic">&ldquo;{inv.public_statements[0]}&rdquo;</p>
                  </div>
                </div>
                {inv.generated_email ? (
                  <div className="mt-4 rounded border border-border bg-obsidian p-3">
                    <p className="text-xs text-muted mb-1">Generated email</p>
                    <p className="text-sm text-text">{inv.generated_email}</p>
                  </div>
                ) : (
                  <button onClick={() => generateEmail(inv.id)} className="btn-secondary mt-4 w-full text-sm py-2">
                    <Mail size={14} /> Generate Email
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
