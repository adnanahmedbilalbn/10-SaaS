"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TeacherLayout } from "@/components/TeacherLayout";
import { StudentCard } from "@/components/StudentCard";
import type { Student, DashboardSnapshot } from "@/types";
import { AlertTriangle, ArrowRight, Filter } from "lucide-react";

export default function TeacherDashboardPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    const params = new URLSearchParams();
    if (filter === "needs_attention") params.set("alert", "needs_attention");
    fetch(`/api/students?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setStudents(d.students || []);
        setSnapshot(d.snapshot || null);
      });
  }, [filter]);

  return (
    <TeacherLayout>
      <div className="p-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text">Class Dashboard</h1>
            <p className="text-sm text-muted">Math 7A · 6 students</p>
          </div>
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-muted" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="input-field w-auto py-2 text-sm"
            >
              <option value="all">All students</option>
              <option value="needs_attention">Needs attention</option>
            </select>
          </div>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {students.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))}
        </div>

        {snapshot && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h2 className="mb-4 text-lg font-bold text-text">Today&apos;s Snapshot</h2>
              <div className="mb-6">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                  Concepts being practiced now
                </div>
                <div className="space-y-2">
                  {snapshot.concepts_in_practice.map((c) => (
                    <div key={c.concept} className="flex items-center justify-between text-sm">
                      <span className="text-text">{c.concept}</span>
                      <span className="metric-value text-sage">{c.count} students</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
                  <AlertTriangle size={14} className="text-attention" />
                  Most common stuck points today
                </div>
                <div className="space-y-3">
                  {snapshot.stuck_points.map((sp) => (
                    <div
                      key={sp.concept}
                      className="rounded-card border border-attention/20 bg-attention/5 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-text">{sp.concept}</span>
                        <span className="text-xs text-attention">{sp.student_count} stuck</span>
                      </div>
                      <p className="mt-1 text-xs text-muted">{sp.specific_gap}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="mb-4 text-lg font-bold text-text">Quick Actions</h2>
              <div className="space-y-3">
                {students
                  .filter((s) => s.status === "needs_attention")
                  .map((s) => (
                    <Link
                      key={s.id}
                      href={`/teacher/student/${s.id}`}
                      className="flex items-center justify-between rounded-card border border-attention/30 bg-surface-raised p-4 transition-colors hover:border-sage/50"
                    >
                      <div>
                        <div className="font-semibold text-text">Jump in — {s.name}</div>
                        <div className="text-xs text-muted">AI-assisted intervention ready</div>
                      </div>
                      <ArrowRight size={18} className="text-sage" />
                    </Link>
                  ))}
                {students.filter((s) => s.status === "needs_attention").length === 0 && (
                  <p className="text-sm text-muted">All students are on track today. Great work!</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </TeacherLayout>
  );
}
