"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/AppLayout";
import { TopBar } from "@/components/Sidebar";
import { MermaidDiagram } from "@/components/MermaidDiagram";
import type { Project } from "@/types";
import { Search, Edit3, Loader2 } from "lucide-react";
import Link from "next/link";

export default function SpecPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeDiagram, setActiveDiagram] = useState(0);
  const [editingMermaid, setEditingMermaid] = useState(false);
  const [mermaidCode, setMermaidCode] = useState("");

  useEffect(() => {
    fetch(`/api/projects/${params.id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then((d) => setProject(d.project))
      .catch(() => router.push("/dashboard"))
      .finally(() => setLoading(false));
  }, [params.id, router]);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex h-screen items-center justify-center">
          <Loader2 size={32} className="animate-spin text-accent" />
        </div>
      </AppLayout>
    );
  }

  if (!project) return null;

  const spec = project.spec;
  const diagrams = spec.diagrams;
  const currentDiagram = diagrams[activeDiagram];

  const filteredTranscript = project.transcript.filter(
    (seg) =>
      !search ||
      seg.text.toLowerCase().includes(search.toLowerCase()) ||
      seg.speaker.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <TopBar
        title={project.name}
        subtitle={`Spec document — ${project.fileName}`}
        action={
          <Link href={`/project/${project.id}/export`} className="btn-primary text-sm">
            Export
          </Link>
        }
      />

      <div className="flex h-[calc(100vh-4rem)]">
        <div className="w-[30%] overflow-y-auto border-r border-border p-4">
          <div className="mb-4 flex items-center gap-2 rounded-card border border-border bg-surface px-3 py-2">
            <Search size={14} className="text-muted" />
            <input
              className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              placeholder="Search transcript..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="space-y-3">
            {filteredTranscript.map((seg, i) => (
              <div key={i} className="rounded-card border border-border bg-surface p-3">
                <div className="mb-1 flex items-center gap-2">
                  <span className="font-mono text-xs text-accent">{seg.timestamp}</span>
                  <span className="font-mono text-xs font-semibold text-ink">{seg.speaker}</span>
                </div>
                <p className="text-sm text-muted">{seg.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="w-[40%] overflow-y-auto border-r border-border p-6">
          <section className="mb-8">
            <h2 className="mb-3 text-xl font-semibold text-ink">Project Overview</h2>
            <p className="text-sm leading-relaxed text-muted">{spec.overview}</p>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-xl font-semibold text-ink">Functional Requirements</h2>
            <div className="space-y-3">
              {spec.functionalRequirements.map((req) => (
                <div key={req.id} className="card p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="req-id">{req.id}</span>
                    <span className={req.priority === "P0" ? "priority-p0" : req.priority === "P1" ? "priority-p1" : "priority-p2"}>
                      {req.priority}
                    </span>
                    {req.owner && (
                      <span className="font-mono text-xs text-muted">@{req.owner}</span>
                    )}
                  </div>
                  <p className="text-sm text-ink">{req.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-8">
            <h2 className="mb-4 text-xl font-semibold text-ink">User Stories</h2>
            {spec.userStories.map((story) => (
              <div key={story.id} className="card mb-4 p-4">
                <span className="req-id">{story.id}</span>
                <p className="mt-2 text-sm text-ink">{story.story}</p>
                <div className="mt-3">
                  <p className="mb-2 font-mono text-xs text-muted">ACCEPTANCE CRITERIA</p>
                  <ul className="space-y-1">
                    {story.acceptanceCriteria.map((ac, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted">
                        <span className="font-mono text-xs text-accent">{i + 1}.</span>
                        {ac}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </section>

          {spec.openQuestions.length > 0 && (
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold text-ink">Open Questions</h2>
              {spec.openQuestions.map((q, i) => (
                <div key={i} className="card mb-2 border-warning/20 p-3">
                  <p className="text-sm text-warning">{q}</p>
                </div>
              ))}
            </section>
          )}

          {spec.decisions.length > 0 && (
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold text-ink">Decision Log</h2>
              {spec.decisions.map((d, i) => (
                <div key={i} className="card mb-2 p-3">
                  <p className="text-sm text-ink">{d}</p>
                </div>
              ))}
            </section>
          )}

          {spec.outOfScope.length > 0 && (
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold text-ink">Out of Scope</h2>
              {spec.outOfScope.map((item, i) => (
                <div key={i} className="card mb-2 p-3 opacity-70">
                  <p className="text-sm text-muted line-through">{item}</p>
                </div>
              ))}
            </section>
          )}
        </div>

        <div className="w-[30%] overflow-y-auto p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Diagrams</h2>
            <Link href={`/project/${project.id}/diagrams`} className="btn-ghost gap-1 text-xs">
              <Edit3 size={14} /> Edit All
            </Link>
          </div>

          {diagrams.length > 0 ? (
            <>
              <div className="mb-4 flex gap-2">
                {diagrams.map((d, i) => (
                  <button
                    key={d.id}
                    onClick={() => { setActiveDiagram(i); setEditingMermaid(false); }}
                    className={`rounded-card border px-3 py-1.5 font-mono text-xs transition-all ${
                      activeDiagram === i
                        ? "border-accent bg-accent/10 text-accent"
                        : "border-border text-muted"
                    }`}
                  >
                    {d.title}
                  </button>
                ))}
              </div>

              {editingMermaid ? (
                <div>
                  <textarea
                    className="input-field mb-3 min-h-[200px] font-mono text-xs"
                    value={mermaidCode || currentDiagram?.mermaidCode}
                    onChange={(e) => setMermaidCode(e.target.value)}
                  />
                  <button onClick={() => setEditingMermaid(false)} className="btn-primary w-full text-sm">
                    Apply Changes
                  </button>
                </div>
              ) : (
                <>
                  {currentDiagram && (
                    <MermaidDiagram code={mermaidCode || currentDiagram.mermaidCode} />
                  )}
                  <button
                    onClick={() => {
                      setMermaidCode(currentDiagram?.mermaidCode || "");
                      setEditingMermaid(true);
                    }}
                    className="btn-secondary mt-3 w-full gap-1 text-sm"
                  >
                    <Edit3 size={14} /> Edit Diagram
                  </button>
                </>
              )}
            </>
          ) : (
            <div className="card flex flex-col items-center justify-center p-8 text-center">
              <p className="text-sm text-muted">No diagrams generated yet</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
