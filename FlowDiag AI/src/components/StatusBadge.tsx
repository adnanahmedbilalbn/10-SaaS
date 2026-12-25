import type { ProjectStatus } from "@/types";

const statusConfig: Record<ProjectStatus, { label: string; className: string }> = {
  processing: {
    label: "Processing",
    className: "border-warning/30 bg-warning/10 text-warning",
  },
  spec_ready: {
    label: "Spec Ready",
    className: "border-accent/30 bg-accent/10 text-accent",
  },
  exported: {
    label: "Exported",
    className: "border-accent/30 bg-accent/10 text-accent",
  },
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const config = statusConfig[status];
  return (
    <span className={`inline-flex items-center rounded-card border px-2.5 py-0.5 font-mono text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  );
}
