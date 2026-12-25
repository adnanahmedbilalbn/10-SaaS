"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import { TopBar } from "@/components/Sidebar";
import { StatusBadge } from "@/components/StatusBadge";
import { UploadModal } from "@/components/UploadModal";
import type { Project } from "@/types";
import { format } from "date-fns";
import { Plus, Eye, Share2, Download, FileAudio, FolderOpen } from "lucide-react";

export default function DashboardPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => (r.ok ? r.json() : { projects: [] }))
      .then((d) => setProjects(d.projects || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout>
      <TopBar
        title="Recent Projects"
        subtitle="Your meeting specs and engineering documents"
        action={
          <button onClick={() => setModalOpen(true)} className="btn-primary gap-2 text-sm">
            <Plus size={16} /> New Project
          </button>
        }
      />

      <div className="p-8">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card h-64 skeleton" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="card flex flex-col items-center justify-center p-16 text-center">
            <FolderOpen size={48} className="mb-4 text-muted" />
            <h3 className="text-lg font-semibold text-ink">No projects yet</h3>
            <p className="mt-2 max-w-sm text-sm text-muted">
              Upload a meeting recording or paste a transcript to generate your first engineering spec.
            </p>
            <Link href="/upload" className="btn-primary mt-6 gap-2 text-sm">
              <Plus size={16} /> Create your first project
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <div key={project.id} className="card card-hover flex flex-col p-5">
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-card border border-border bg-navy">
                      <FileAudio size={18} className="text-accent" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-ink">{project.name}</h3>
                      <p className="font-mono text-xs text-muted">{project.fileName}</p>
                    </div>
                  </div>
                  <StatusBadge status={project.status} />
                </div>

                <div className="mb-4 flex gap-4 font-mono text-xs text-muted">
                  <span>{format(new Date(project.meetingDate), "MMM d, yyyy")}</span>
                  <span>{project.duration}</span>
                </div>

                {project.spec.functionalRequirements.length > 0 && (
                  <div className="mb-4 rounded-card border border-border bg-navy p-3">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted">Preview</p>
                    {project.spec.functionalRequirements.slice(0, 2).map((req) => (
                      <div key={req.id} className="mb-1.5 flex items-start gap-2 text-sm last:mb-0">
                        <span className="req-id shrink-0">{req.id}</span>
                        <span className={`shrink-0 ${req.priority === "P0" ? "priority-p0" : "priority-p1"}`}>
                          {req.priority}
                        </span>
                        <span className="truncate text-muted">{req.description}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex gap-2">
                  <Link
                    href={`/project/${project.id}/spec`}
                    className="btn-secondary flex-1 gap-1.5 py-2 text-xs"
                  >
                    <Eye size={14} /> View Spec
                  </Link>
                  <Link
                    href={`/project/${project.id}/export`}
                    className="btn-ghost gap-1.5 py-2 text-xs"
                  >
                    <Download size={14} /> Export
                  </Link>
                  <button className="btn-ghost gap-1.5 py-2 text-xs">
                    <Share2 size={14} /> Share
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <UploadModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </AppLayout>
  );
}
