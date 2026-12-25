"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import type { SearchProfile, DashboardMetrics } from "@/types";
import { Plus, Search, Users, Mail, TrendingUp, ArrowRight } from "lucide-react";

export default function DashboardPage() {
  const [searches, setSearches] = useState<SearchProfile[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  useEffect(() => {
    fetch("/api/searches")
      .then((r) => r.json())
      .then((d) => {
        setSearches(d.searches || []);
        setMetrics(d.metrics || null);
      });
  }, []);

  return (
    <AppLayout>
      <div className="p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="heading-display text-3xl font-bold text-text">Dashboard</h1>
            <p className="mt-1 text-sm text-muted">Executive search intelligence at a glance</p>
          </div>
          <Link href="/search/new" className="btn-primary">
            <Plus size={16} /> New Search
          </Link>
        </div>

        {metrics && (
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {[
              { label: "Active Searches", value: metrics.activeSearches, icon: Search },
              { label: "Total Candidates", value: metrics.totalCandidates, icon: Users },
              { label: "Reply Rate", value: `${metrics.replyRate}%`, icon: TrendingUp },
              { label: "Pending Outreach", value: metrics.pendingOutreach, icon: Mail },
            ].map((m) => (
              <div key={m.label} className="card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted">{m.label}</span>
                  <m.icon size={16} className="text-citrus" />
                </div>
                <div className="metric-value mt-2 text-3xl font-bold text-text">{m.value}</div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10">
          <h2 className="text-lg font-semibold text-text">Active Searches</h2>
          <div className="mt-4 space-y-3">
            {searches.map((search) => (
              <Link
                key={search.id}
                href={`/search/${search.id}`}
                className="card card-hover flex items-center justify-between p-5"
              >
                <div>
                  <h3 className="font-semibold text-text">{search.title}</h3>
                  <p className="mt-1 text-sm text-muted">
                    {search.seniority} · {search.skills_required.slice(0, 3).join(", ")} · {search.candidate_count} candidates
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded px-2 py-0.5 text-xs ${
                    search.status === "active" ? "bg-citrus/10 text-citrus" : "bg-surface-raised text-muted"
                  }`}>
                    {search.status}
                  </span>
                  <ArrowRight size={16} className="text-muted" />
                </div>
              </Link>
            ))}
            {searches.length === 0 && (
              <div className="card p-8 text-center">
                <p className="text-muted">No searches yet. Create your first candidate search.</p>
                <Link href="/search/new" className="btn-primary mt-4 inline-flex">Create Search</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
