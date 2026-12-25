"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StudentLayout } from "@/components/StudentLayout";
import { ConceptMap, ConceptMapLegend } from "@/components/ConceptMap";
import type { PlacementQuestion } from "@/types";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

type Phase = "intro" | "test" | "results";

export default function PlacementPage() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [questions, setQuestions] = useState<PlacementQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<{ questionId: string; selected: number }[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<{ startConcept: string; message: string } | null>(null);
  const [mastery, setMastery] = useState<{ concept_id: string; status: "mastered" | "in_progress" | "not_started"; mastery: number; attempts: number }[]>([]);

  useEffect(() => {
    fetch("/api/placement")
      .then((r) => r.json())
      .then((d) => setQuestions(d.questions || []));
  }, []);

  const q = questions[currentQ];
  const adaptiveQuestions = questions.slice(0, 8);

  function handleAnswer() {
    if (selected === null || !q) return;
    const newAnswers = [...answers, { questionId: q.id, selected }];
    setAnswers(newAnswers);
    setSelected(null);

    if (currentQ < adaptiveQuestions.length - 1) {
      const lastCorrect = selected === q.correct_index;
      const nextIndex = lastCorrect
        ? Math.min(currentQ + 1, adaptiveQuestions.length - 1)
        : Math.max(0, currentQ);
      setCurrentQ(nextIndex === currentQ ? currentQ + 1 : nextIndex);
    } else {
      finishTest(newAnswers);
    }
  }

  async function finishTest(finalAnswers: typeof answers) {
    const res = await fetch("/api/placement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: finalAnswers }),
    });
    const data = await res.json();
    setResult({ startConcept: data.startConcept, message: data.message });

    if (data.mastery?.length) {
      setMastery(data.mastery);
    }
    setPhase("results");
  }

  return (
    <StudentLayout>
      <div className="p-8 lg:p-12 max-w-3xl mx-auto">
        <Link href="/student/dashboard" className="btn-ghost mb-6 -ml-2">
          <ArrowLeft size={16} /> Back to home
        </Link>

        {phase === "intro" && (
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-sage/10">
              <Sparkles className="h-8 w-8 text-sage" />
            </div>
            <h1 className="text-3xl font-bold text-text">Placement Assessment</h1>
            <p className="mt-4 text-lg text-muted">
              This short adaptive test helps us understand what you already know — so we can start you at exactly the right place. No grades, just growth.
            </p>
            <p className="mt-2 text-sm text-muted">About 10 minutes · {adaptiveQuestions.length || 8} questions</p>
            <button onClick={() => setPhase("test")} className="btn-primary mt-8 text-lg px-8">
              Begin Assessment <ArrowRight size={20} />
            </button>
          </div>
        )}

        {phase === "test" && q && (
          <div>
            <div className="mb-6">
              <div className="mb-2 flex justify-between text-sm text-muted">
                <span>Question {currentQ + 1} of {adaptiveQuestions.length}</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${((currentQ + 1) / adaptiveQuestions.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="card p-6">
              <p className="text-xl font-medium text-text">{q.question}</p>
              <div className="mt-6 space-y-3">
                {q.options.map((opt, i) => (
                  <button
                    key={opt}
                    onClick={() => setSelected(i)}
                    className={`w-full rounded-card border p-4 text-left text-sm transition-colors ${
                      selected === i
                        ? "border-sage bg-sage/10 text-text"
                        : "border-border bg-surface-raised text-muted hover:border-sage/50"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                onClick={handleAnswer}
                disabled={selected === null}
                className="btn-primary mt-6 w-full"
              >
                {currentQ < adaptiveQuestions.length - 1 ? "Next Question" : "See My Learning Map"}
              </button>
            </div>
          </div>
        )}

        {phase === "results" && result && (
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-sage/20">
              <Sparkles className="h-8 w-8 text-sage" />
            </div>
            <h1 className="text-3xl font-bold text-text">Your learning map is ready!</h1>
            <p className="mt-4 text-lg text-muted">{result.message}</p>
            <p className="mt-2 text-sm text-sage">
              Starting point: {result.startConcept.replace(/-/g, " ")}
            </p>

            <div className="mt-8 card p-6 text-left">
              <ConceptMapLegend />
              <div className="mt-4">
                <ConceptMap mastery={mastery} />
              </div>
            </div>

            <Link
              href={`/student/learn/${result.startConcept}`}
              className="btn-primary mt-8 inline-flex text-lg px-8"
            >
              Start Learning Today <ArrowRight size={20} />
            </Link>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
