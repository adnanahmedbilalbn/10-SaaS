"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import { MatchScore } from "@/components/candidates/MatchScore";
import type { Candidate, SearchProfile } from "@/types";

const COLUMN_COLORS: Record<string, string> = {
  sourced: "border-muted",
  reviewed: "border-citrus/50",
  emailed: "border-citrus",
  replied: "border-citrus-dark",
  interview: "border-citrus",
  offer: "border-citrus",
  closed: "border-border",
};

export default function PipelinePage() {
  const [pipeline, setPipeline] = useState<{ id: string; title: string; candidates: Candidate[] }[]>([]);
  const [searches, setSearches] = useState<SearchProfile[]>([]);
  const [searchFilter, setSearchFilter] = useState("all");

  useEffect(() => {
    loadPipeline();
  }, [searchFilter]);

  function loadPipeline() {
    const url = searchFilter === "all" ? "/api/pipeline" : `/api/pipeline?search_id=${searchFilter}`;
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        setPipeline(d.pipeline || []);
        setSearches(d.searches || []);
      });
  }

  async function handleDragEnd(candidateId: string, newStatus: string) {
    await fetch("/api/candidates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: candidateId, status: newStatus }),
    });
    loadPipeline();
  }

  return (
    <AppLayout>
      <div className="p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="heading-display text-3xl font-bold text-text">Pipeline</h1>
            <p className="mt-1 text-sm text-muted">Kanban view across all searches</p>
          </div>
          <select
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="all">All Searches</option>
            {searches.map((s) => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
        </div>

        <div className="mt-8 flex gap-4 overflow-x-auto pb-4">
          {pipeline.map((col) => (
            <div
              key={col.id}
              className="w-72 shrink-0"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const candidateId = e.dataTransfer.getData("candidateId");
                if (candidateId) handleDragEnd(candidateId, col.id);
              }}
            >
              <div className={`mb-3 border-b-2 pb-2 ${COLUMN_COLORS[col.id] || "border-border"}`}>
                <h3 className="text-sm font-semibold text-text">{col.title}</h3>
                <span className="text-xs text-muted">{col.candidates.length}</span>
              </div>
              <div className="space-y-3 min-h-[200px]">
                {col.candidates.map((c) => (
                  <div
                    key={c.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("candidateId", c.id)}
                    className="card cursor-grab p-4 active:cursor-grabbing"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link href={`/candidate/${c.id}`} className="text-sm font-medium text-text hover:text-citrus">
                          {c.name}
                        </Link>
                        <p className="text-xs text-muted">{c.current_role}</p>
                      </div>
                      <MatchScore score={c.match_score} size={36} />
                    </div>
                    <p className="mt-2 text-xs text-muted">{c.company}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
