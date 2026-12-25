"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/AppLayout";
import { TopBar } from "@/components/Sidebar";
import type { Project } from "@/types";
import {
  BookOpen,
  Ticket,
  FileText,
  FileDown,
  Link2,
  Check,
  Copy,
  Loader2,
} from "lucide-react";

const exportOptions = [
  {
    id: "notion",
    icon: BookOpen,
    title: "Export to Notion",
    description: "Creates a Notion page with full spec and embedded diagrams",
    action: "Export to Notion page",
  },
  {
    id: "jira",
    icon: Ticket,
    title: "Create Jira Tickets",
    description: "One ticket per user story with acceptance criteria as checklist",
    action: "Create Jira tickets",
  },
  {
    id: "confluence",
    icon: FileText,
    title: "Export to Confluence",
    description: "Formatted document with requirements, stories, and diagrams",
    action: "Export to Confluence",
  },
  {
    id: "markdown",
    icon: FileDown,
    title: "Download Markdown",
    description: "Download complete spec as a .md file",
    action: "Download .md",
  },
  {
    id: "pdf",
    icon: FileDown,
    title: "Download PDF",
    description: "Formatted PDF with all sections and diagrams",
    action: "Download PDF",
  },
  {
    id: "share",
    icon: Link2,
    title: "Share Link",
    description: "Public read-only URL for stakeholders",
    action: "Generate share link",
  },
];

export default function ExportPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [exportLoading, setExportLoading] = useState<string | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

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

  const handleExport = (id: string) => {
    if (!project) return;
    setExportLoading(id);
    setTimeout(() => {
      setExportLoading(null);
      setCompleted((prev) => [...prev, id]);
      if (id === "share") {
        setShareLink(`https://flowdiag.ai/share/${project.id}`);
      }
      if (id === "markdown") {
        const blob = new Blob([`# ${project.name}\n\n${project.spec.overview}`], { type: "text/markdown" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${project.name.toLowerCase().replace(/\s+/g, "-")}-spec.md`;
        a.click();
        URL.revokeObjectURL(url);
      }
    }, 1500);
  };

  const copyLink = () => {
    if (shareLink) {
      navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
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
      <TopBar title="Export" subtitle={`${project.name} — choose your export destination`} />

      <div className="mx-auto max-w-4xl p-8">
        <div className="grid gap-4 md:grid-cols-2">
          {exportOptions.map((option) => {
            const Icon = option.icon;
            const isLoading = exportLoading === option.id;
            const isDone = completed.includes(option.id);

            return (
              <div key={option.id} className="card card-hover p-6">
                <div className="mb-4 flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-card border border-border bg-navy">
                    <Icon size={22} className="text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-ink">{option.title}</h3>
                    <p className="mt-1 text-sm text-muted">{option.description}</p>
                  </div>
                </div>

                {option.id === "share" && shareLink ? (
                  <div className="flex items-center gap-2">
                    <input className="input-field flex-1 font-mono text-xs" value={shareLink} readOnly />
                    <button onClick={copyLink} className="btn-secondary gap-1 px-3 py-2 text-xs">
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handleExport(option.id)}
                    disabled={isLoading || isDone}
                    className={`w-full gap-2 text-sm ${isDone ? "btn-ghost" : "btn-secondary"}`}
                  >
                    {isLoading ? (
                      <><Loader2 size={14} className="animate-spin" /> Exporting...</>
                    ) : isDone ? (
                      <><Check size={14} className="text-accent" /> Done</>
                    ) : (
                      option.action
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="card mt-8 p-6">
          <h3 className="mb-4 font-semibold text-ink">Export Summary</h3>
          <div className="grid grid-cols-3 gap-4 font-mono text-sm">
            <div>
              <span className="text-muted">Requirements</span>
              <p className="text-accent">{project.spec.functionalRequirements.length}</p>
            </div>
            <div>
              <span className="text-muted">User Stories</span>
              <p className="text-accent">{project.spec.userStories.length}</p>
            </div>
            <div>
              <span className="text-muted">Diagrams</span>
              <p className="text-accent">{project.spec.diagrams.length}</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
