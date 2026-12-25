"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AppLayout } from "@/components/AppLayout";
import { CandidateCard } from "@/components/candidates/CandidateCard";
import type { SearchProfile, Candidate } from "@/types";
import { Filter } from "lucide-react";

export default function SearchPipelinePage() {
  const params = useParams();
  const searchId = params.id as string;
  const [search, setSearch] = useState<SearchProfile | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetch("/api/searches")
      .then((r) => r.json())
      .then((d) => {
        const s = (d.searches || []).find((s: SearchProfile) => s.id === searchId);
        setSearch(s || null);
      });
    fetch(`/api/candidates?search_id=${searchId}`)
      .then((r) => r.json())
      .then((d) => setCandidates(d.candidates || []));
  }, [searchId]);

  async function handleStatusChange(id: string, status: string) {
    await fetch("/api/candidates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, status: status as Candidate["status"] } : c)));
  }

  async function handleSkip(id: string) {
    await handleStatusChange(id, "skipped");
  }

  const filtered = filter === "all"
    ? candidates
    : candidates.filter((c) => c.source === filter);

  return (
    <AppLayout>
      <div className="flex min-h-screen">
        <aside className="w-64 shrink-0 border-r border-border bg-surface p-6">
          <h2 className="text-sm font-semibold text-text">Search Settings</h2>
          {search && (
            <div className="mt-4 space-y-3 text-xs text-muted">
              <div><span className="text-citrus">Role:</span> {search.title}</div>
              <div><span className="text-citrus">Seniority:</span> {search.seniority}</div>
              <div><span className="text-citrus">Experience:</span> {search.years_min}–{search.years_max} yrs</div>
              <div>
                <span className="text-citrus">Required:</span>{" "}
                {search.skills_required.join(", ")}
              </div>
              <div className="flex flex-wrap gap-1 pt-2">
                {search.source_github && <span className="skill-tag">GitHub</span>}
                {search.source_linkedin && <span className="skill-tag">LinkedIn</span>}
                {search.source_academic && <span className="skill-tag">Academic</span>}
              </div>
            </div>
          )}
          <button className="btn-secondary mt-6 w-full text-xs">
            <Filter size={12} /> Add Filter
          </button>
        </aside>

        <main className="flex-1 p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="heading-display text-2xl font-bold text-text">
                {search?.title || "Candidate Pipeline"}
              </h1>
              <p className="text-sm text-muted">{candidates.length} candidates sourced</p>
            </div>
            <div className="flex gap-2">
              {["all", "github", "linkedin", "academic"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-card border px-3 py-1.5 text-xs capitalize ${
                    filter === f ? "border-citrus bg-citrus/10 text-citrus" : "border-border text-muted"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filtered.map((candidate) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                onSkip={handleSkip}
                onStatusChange={handleStatusChange}
              />
            ))}
            {filtered.length === 0 && (
              <div className="card p-8 text-center text-muted">
                No candidates match this filter. Sourcing in progress...
              </div>
            )}
          </div>
        </main>
      </div>
    </AppLayout>
  );
}
