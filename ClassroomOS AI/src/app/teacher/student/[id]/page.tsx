"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { TeacherLayout } from "@/components/TeacherLayout";
import { ConceptMap, ConceptMapLegend, getConceptName } from "@/components/ConceptMap";
import type { Student } from "@/types";
import { Flame, Clock, Send, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function StudentDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [student, setStudent] = useState<Student | null>(null);
  const [encouragement, setEncouragement] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    fetch(`/api/students?id=${id}`)
      .then((r) => r.json())
      .then((d) => setStudent(d.student || null));
  }, [id]);

  async function sendEncouragement() {
    setSending(true);
    const res = await fetch("/api/claude", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "encourage", studentId: id }),
    });
    const data = await res.json();
    setEncouragement(data.note || "");
    setSent(true);
    setSending(false);
  }

  if (!student) {
    return (
      <TeacherLayout>
        <div className="flex h-96 items-center justify-center text-muted">Loading...</div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout>
      <div className="p-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <div className="card p-6">
              <div className="flex flex-col items-center text-center">
                <Image
                  src={student.avatar_url}
                  alt={student.name}
                  width={80}
                  height={80}
                  className="rounded-full bg-surface-raised"
                />
                <h1 className="mt-4 text-xl font-bold text-text">{student.name}</h1>
                <p className="text-sm text-muted">Grade {student.grade} · {student.subjects.join(", ")}</p>
              </div>
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Flame size={16} className="text-sage" />
                  <span className="text-muted">Streak:</span>
                  <span className="font-semibold text-text">{student.streak} days</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock size={16} className="text-muted" />
                  <span className="text-muted">Last active:</span>
                  <span className="text-text">{formatDistanceToNow(new Date(student.last_active), { addSuffix: true })}</span>
                </div>
              </div>
              <button
                onClick={sendEncouragement}
                disabled={sending}
                className="btn-primary mt-6 w-full text-sm"
              >
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                Send encouragement
              </button>
              {sent && encouragement && (
                <div className="mt-4 rounded-card border border-sage/30 bg-sage/10 p-3 text-sm text-text">
                  {encouragement}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="card p-6">
              <h2 className="mb-2 text-lg font-bold text-text">Concept Map</h2>
              <ConceptMapLegend />
              <div className="mt-4">
                <ConceptMap mastery={student.concept_mastery} />
              </div>
              {student.concept_mastery
                .filter((m) => m.specific_gap)
                .map((m) => (
                  <div key={m.concept_id} className="mt-4 rounded-card border border-attention/30 bg-attention/5 p-3">
                    <div className="text-sm font-semibold text-attention">
                      Gap: {getConceptName(m.concept_id)}
                    </div>
                    <p className="mt-1 text-xs text-muted">{m.specific_gap}</p>
                  </div>
                ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="card p-6">
              <h2 className="mb-4 text-lg font-bold text-text">Recent Activity</h2>
              <div className="space-y-4">
                {student.recent_sessions.length === 0 ? (
                  <p className="text-sm text-muted">No recent sessions</p>
                ) : (
                  student.recent_sessions.slice(0, 5).map((session) => (
                    <div key={session.id} className="border-b border-border pb-3 last:border-0">
                      <div className="text-xs text-muted">{session.date}</div>
                      <div className="text-sm font-medium text-text">{session.concepts.join(", ")}</div>
                      <div className="mt-1 flex gap-3 text-xs text-muted">
                        <span>{session.performance}% performance</span>
                        <span>{session.time_minutes} min</span>
                        {session.quiz_score && <span>Quiz: {session.quiz_score}%</span>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </TeacherLayout>
  );
}
