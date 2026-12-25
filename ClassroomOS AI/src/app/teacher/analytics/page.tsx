"use client";

import { useEffect, useState } from "react";
import { TeacherLayout } from "@/components/TeacherLayout";
import type { ClassAnalytics } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Mail, Loader2, Eye } from "lucide-react";

export default function TeacherAnalyticsPage() {
  const [analytics, setAnalytics] = useState<ClassAnalytics | null>(null);
  const [reportPreview, setReportPreview] = useState<string>("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then(setAnalytics);
  }, []);

  async function previewReport() {
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preview: true }),
    });
    const data = await res.json();
    setReportPreview(
      data.reports
        ?.map(
          (r: { student_name: string; encouragement: string; time_spent_minutes: number }) =>
            `${r.student_name}: ${r.encouragement} (${r.time_spent_minutes} min this week)`
        )
        .join("\n\n") || "No reports"
    );
  }

  async function sendReports() {
    setSending(true);
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preview: false }),
    });
    const data = await res.json();
    setReportPreview(data.message || "Reports sent!");
    setSending(false);
  }

  if (!analytics) {
    return (
      <TeacherLayout>
        <div className="flex h-96 items-center justify-center text-muted">Loading analytics...</div>
      </TeacherLayout>
    );
  }

  const heatmapColors = (difficulty: number) => {
    if (difficulty > 70) return "#FCD34D";
    if (difficulty > 50) return "#5A8A6A";
    return "#4ADE80";
  };

  return (
    <TeacherLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text">Class Analytics</h1>
          <p className="text-sm text-muted">Math 7A · Weekly progress: {analytics.weekly_progress}%</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <h2 className="mb-4 text-lg font-bold text-text">Class Average Progress by Concept</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.class_average_progress} layout="vertical">
                <XAxis type="number" domain={[0, 100]} stroke="#5A8A6A" fontSize={12} />
                <YAxis type="category" dataKey="concept" stroke="#5A8A6A" fontSize={11} width={120} />
                <Tooltip
                  contentStyle={{ background: "#0F2416", border: "1px solid #1E3A26", borderRadius: 8 }}
                  labelStyle={{ color: "#E8F5E9" }}
                />
                <Bar dataKey="average" fill="#4ADE80" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-6">
            <h2 className="mb-4 text-lg font-bold text-text">Time-on-Task by Student</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.time_on_task}>
                <XAxis dataKey="student" stroke="#5A8A6A" fontSize={12} />
                <YAxis stroke="#5A8A6A" fontSize={12} />
                <Tooltip
                  contentStyle={{ background: "#0F2416", border: "1px solid #1E3A26", borderRadius: 8 }}
                />
                <Bar dataKey="minutes" fill="#4ADE80" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-6 lg:col-span-2">
            <h2 className="mb-4 text-lg font-bold text-text">Concept Difficulty Heatmap</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {analytics.difficulty_heatmap.map((item) => (
                <div
                  key={item.concept}
                  className="rounded-card p-4"
                  style={{ backgroundColor: `${heatmapColors(item.difficulty)}20`, borderLeft: `3px solid ${heatmapColors(item.difficulty)}` }}
                >
                  <div className="text-sm font-semibold text-text">{item.concept}</div>
                  <div className="mt-1 text-xs text-muted">
                    Difficulty: {item.difficulty}% · {item.student_count} students struggling
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6 lg:col-span-2">
            <h2 className="mb-4 text-lg font-bold text-text">Weekly Parent Report</h2>
            <p className="mb-4 text-sm text-muted">
              Auto-email progress summaries to parents every week. Preview before sending.
            </p>
            <div className="flex flex-wrap gap-3">
              <button onClick={previewReport} className="btn-secondary text-sm">
                <Eye size={16} /> Preview Reports
              </button>
              <button onClick={sendReports} disabled={sending} className="btn-primary text-sm">
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
                Send to Parents
              </button>
            </div>
            {reportPreview && (
              <pre className="mt-4 max-h-48 overflow-auto rounded-card border border-border bg-surface-raised p-4 text-xs text-muted whitespace-pre-wrap">
                {reportPreview}
              </pre>
            )}
          </div>
        </div>
      </div>
    </TeacherLayout>
  );
}
