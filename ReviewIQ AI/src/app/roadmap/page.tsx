"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Map, Download, ExternalLink } from "lucide-react";
import type { RoadmapData, RoadmapItem } from "@/types";

function RoadmapSection({ title, items, color }: { title: string; items: RoadmapItem[]; color: string }) {
  return (
    <div className="card p-6">
      <h3 className={`mb-4 text-lg font-bold ${color}`}>{title}</h3>
      <div className="space-y-4">
        {items.map((item, i) => (
          <div key={i} className="border-b border-border pb-4 last:border-0 last:pb-0">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-text">{item.title}</p>
                <p className="mt-1 text-xs text-muted">{item.review_count} reviews · Priority: {item.priority}</p>
              </div>
              <span className={`rounded px-2 py-0.5 text-[10px] uppercase ${
                item.priority === "high" ? "bg-coral/10 text-coral" : item.priority === "medium" ? "bg-surface-raised text-muted" : "bg-surface-raised text-muted"
              }`}>{item.priority}</span>
            </div>
            {item.version_correlation && (
              <p className="mt-1 text-xs text-coral">{item.version_correlation}</p>
            )}
            <ul className="mt-2 space-y-1">
              {item.evidence.map((e, j) => (
                <li key={j} className="text-xs italic text-muted">&ldquo;{e}&rdquo;</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RoadmapPage() {
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);

  useEffect(() => {
    fetch("/api/roadmap").then((r) => r.json()).then((d) => setRoadmap(d.roadmap));
  }, []);

  if (!roadmap) return <AppLayout><div className="p-8 text-muted">Generating roadmap...</div></AppLayout>;

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2"><Map size={20} className="text-coral" /></div>
            <h1 className="text-2xl font-bold text-text">Roadmap Export</h1>
            <p className="text-sm text-muted">AI-generated product brief from review clusters</p>
          </div>
          <div className="flex gap-2">
            {["Notion", "Linear", "Jira", "CSV"].map((fmt) => (
              <button key={fmt} className="btn-secondary text-xs">
                <Download size={12} /> {fmt}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <RoadmapSection title="Top Feature Requests" items={roadmap.top_features} color="text-coral" />
          <RoadmapSection title="Top Reported Bugs" items={roadmap.top_bugs} color="text-coral" />
          <RoadmapSection title="Features to Double Down On" items={roadmap.praise_items} color="text-positive" />
          <RoadmapSection title="Competitive Mentions" items={roadmap.competitive_mentions} color="text-muted" />
        </div>

        <p className="mt-6 text-xs text-muted">
          Generated {new Date(roadmap.generated_at).toLocaleString()} · Based on AI analysis of all review clusters
        </p>
      </div>
    </AppLayout>
  );
}
