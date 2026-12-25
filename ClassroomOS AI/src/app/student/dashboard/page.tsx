"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StudentLayout } from "@/components/StudentLayout";
import type { Concept, SessionUser } from "@/types";
import { Flame, ArrowRight, MessageCircle, Map } from "lucide-react";

export default function StudentDashboardPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [concepts, setConcepts] = useState<Concept[]>([]);
  const [journey, setJourney] = useState({ completed: 0, total: 0, current: "Getting started" });
  const [recommended, setRecommended] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then((r) => r.json()),
      fetch("/api/student/progress").then((r) => (r.ok ? r.json() : null)),
    ]).then(([me, progress]) => {
      if (me.user) setUser(me.user);
      if (progress) {
        setConcepts(progress.concepts || []);
        setJourney(progress.journey || journey);
        setRecommended(progress.recommended?.length ? progress.recommended : ["Fraction Division", "Ratios & Proportions"]);
      }
    });
  }, []);

  const firstName = user?.full_name?.split(" ")[0] || "there";

  return (
    <StudentLayout>
      <div className="p-8 lg:p-12">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-text">
            Hey {firstName}! 👋
          </h1>
          <p className="mt-2 text-lg text-muted">Ready to keep growing today?</p>
        </div>

        <div className="mb-8 flex items-center gap-3 rounded-card border border-sage/30 bg-sage/10 px-5 py-4">
          <Flame className="h-6 w-6 text-sage" />
          <div>
            <div className="text-sm text-muted">Current streak</div>
            <div className="text-2xl font-bold text-sage">{user?.streak || 12} days</div>
          </div>
        </div>

        <div className="mb-8 card p-6">
          <div className="mb-4 flex items-center gap-2">
            <Map className="h-5 w-5 text-sage" />
            <h2 className="text-xl font-bold text-text">Your Learning Journey</h2>
          </div>
          <div className="relative py-4">
            <div className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-surface-raised" />
            <div
              className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-sage transition-all"
              style={{ width: `${(journey.completed / journey.total) * 100}%` }}
            />
            <div className="relative flex justify-between">
              {concepts.slice(0, 6).map((c, i) => (
                <div
                  key={c.id}
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                    i < journey.completed ? "bg-sage text-chalkboard" : i === journey.completed ? "bg-attention text-chalkboard ring-4 ring-attention/30" : "bg-surface-raised text-muted"
                  }`}
                  title={c.name}
                >
                  {i + 1}
                </div>
              ))}
            </div>
          </div>
          <p className="mt-4 text-sm text-muted">
            Currently exploring: <span className="font-semibold text-text">{journey.current}</span>
          </p>
        </div>

        <div className="mb-8 card p-6">
          <h2 className="mb-4 text-xl font-bold text-text">Today&apos;s Learning Path</h2>
          <div className="space-y-3">
            {recommended.map((concept) => (
              <div key={concept} className="flex items-center gap-3 rounded-card bg-surface-raised p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sage/20 text-sm font-bold text-sage">
                  ✓
                </div>
                <span className="flex-1 font-medium text-text">{concept}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-4">
          <Link href="/student/learn/fraction-division" className="btn-primary text-lg px-8 py-4">
            Continue Learning <ArrowRight size={20} />
          </Link>
          <Link href="/student/placement" className="btn-secondary text-lg px-8 py-4">
            <Map size={20} /> Placement Test
          </Link>
          <Link href="/student/tutor" className="btn-secondary text-lg px-8 py-4">
            <MessageCircle size={20} /> Ask a Question
          </Link>
        </div>
      </div>
    </StudentLayout>
  );
}
