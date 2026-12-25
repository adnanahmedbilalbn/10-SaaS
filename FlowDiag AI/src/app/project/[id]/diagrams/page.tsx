"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/AppLayout";
import { TopBar } from "@/components/Sidebar";
import { DiagramEditor } from "@/components/DiagramEditor";
import { MermaidDiagram } from "@/components/MermaidDiagram";
import type { Project } from "@/types";
import { Download, Image as ImageIcon, Sparkles, Loader2 } from "lucide-react";

export default function DiagramsPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"flow" | "mermaid">("flow");
  const [aiPrompt, setAiPrompt] = useState("");
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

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

  const handleGenerate = () => {
    if (!aiPrompt.trim()) return;
    setGenerating(true);
    setTimeout(() => {
      setGeneratedCode(`flowchart TD
    A[${aiPrompt}] --> B[Process Step]
    B --> C{Decision}
    C -->|Yes| D[Action A]
    C -->|No| E[Action B]
    D --> F[End]
    E --> F`);
      setGenerating(false);
      setView("mermaid");
    }, 2000);
  };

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

  return (
    <AppLayout>
      <TopBar
        title="Diagram Editor"
        subtitle={project.name}
        action={
          <div className="flex gap-2">
            <button className="btn-secondary gap-1.5 text-sm">
              <ImageIcon size={14} /> Export PNG
            </button>
            <button className="btn-secondary gap-1.5 text-sm">
              <Download size={14} /> Export SVG
            </button>
          </div>
        }
      />

      <div className="flex h-[calc(100vh-4rem)] flex-col">
        <div className="flex items-center justify-between border-b border-border bg-surface px-6 py-3">
          <div className="flex gap-2">
            <button
              onClick={() => setView("flow")}
              className={`rounded-card border px-4 py-1.5 font-mono text-xs transition-all ${
                view === "flow" ? "border-accent bg-accent/10 text-accent" : "border-border text-muted"
              }`}
            >
              React Flow
            </button>
            <button
              onClick={() => setView("mermaid")}
              className={`rounded-card border px-4 py-1.5 font-mono text-xs transition-all ${
                view === "mermaid" ? "border-accent bg-accent/10 text-accent" : "border-border text-muted"
              }`}
            >
              Mermaid
            </button>
          </div>

          <div className="flex items-center gap-2">
            <input
              className="input-field w-64 text-sm"
              placeholder="Describe a flow to generate..."
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
            />
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="btn-primary gap-1.5 text-sm"
            >
              <Sparkles size={14} />
              {generating ? "Generating..." : "Generate"}
            </button>
          </div>
        </div>

        <div className="flex-1">
          {view === "flow" ? (
            <DiagramEditor />
          ) : (
            <div className="flex h-full items-center justify-center p-8">
              {generatedCode ? (
                <div className="w-full max-w-3xl">
                  <MermaidDiagram code={generatedCode} />
                </div>
              ) : project.spec.diagrams[0] ? (
                <div className="w-full max-w-3xl">
                  <MermaidDiagram code={project.spec.diagrams[0].mermaidCode} />
                </div>
              ) : (
                <p className="text-muted">No diagrams available. Use AI generation above.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
