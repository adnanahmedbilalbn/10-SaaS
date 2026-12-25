"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { StudentLayout } from "@/components/StudentLayout";
import { DesmosGraph } from "@/components/DesmosGraph";
import type { Concept, PracticeProblem, ProblemAttempt, AdaptiveAssessment } from "@/types";
import { ArrowLeft, RefreshCw, Volume2, CheckCircle, HelpCircle, Loader2 } from "lucide-react";

export default function LessonPage() {
  const params = useParams();
  const conceptId = params.conceptId as string;

  const [concept, setConcept] = useState<Concept | null>(null);

  const [explanation, setExplanation] = useState("");
  const [loadingExplanation, setLoadingExplanation] = useState(true);
  const [problems, setProblems] = useState<PracticeProblem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<{ type: "correct" | "needs-work"; message: string } | null>(null);
  const [history, setHistory] = useState<ProblemAttempt[]>([]);
  const [wrongStreak, setWrongStreak] = useState(0);
  const [assessment, setAssessment] = useState<AdaptiveAssessment | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadExplanation = useCallback(async (rephrase = false) => {
    setLoadingExplanation(true);
    const res = await fetch("/api/claude", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "explain",
        conceptId,
        previousStruggle: rephrase ? "general understanding" : undefined,
      }),
    });
    const data = await res.json();
    setExplanation(data.explanation || "");
    setLoadingExplanation(false);
  }, [conceptId]);

  useEffect(() => {
    loadExplanation();
    fetch(`/api/lessons?conceptId=${conceptId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.concept) setConcept(d.concept);
        if (d?.problems) setProblems(d.problems);
      });
  }, [conceptId, loadExplanation]);

  const currentProblem = problems[currentIndex];

  function normalizeAnswer(a: string) {
    return a.trim().toLowerCase().replace(/\s+/g, "");
  }

  async function submitAnswer() {
    if (!currentProblem || !answer.trim()) return;
    setSubmitting(true);

    const correct = normalizeAnswer(answer) === normalizeAnswer(currentProblem.answer);
    const attempt: ProblemAttempt = {
      problem_id: currentProblem.id,
      student_answer: answer,
      correct,
      timestamp: new Date().toISOString(),
    };

    const newHistory = [...history, attempt];
    setHistory(newHistory);

    if (correct) {
      setFeedback({
        type: "correct",
        message: `Great work! ${currentProblem.explanation}`,
      });
      setWrongStreak(0);
    } else {
      const newWrong = wrongStreak + 1;
      setWrongStreak(newWrong);
      let message = `Let's walk through this step by step. ${currentProblem.hint}\n\n${currentProblem.explanation}`;
      if (newWrong >= 3) {
        message += "\n\nIt looks like the reciprocal rule might need extra practice. Let's focus on that specific skill.";
      }
      setFeedback({ type: "needs-work", message });
    }

    const assessRes = await fetch("/api/claude", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "assess", conceptId, history: newHistory }),
    });
    const assessData = await assessRes.json();
    setAssessment(assessData.assessment);
    setSubmitting(false);
  }

  function nextProblem() {
    setAnswer("");
    setFeedback(null);
    if (currentIndex < problems.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  }

  function speakText(text: string) {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  }

  if (!concept) {
    return (
      <StudentLayout>
        <div className="p-8 text-muted">Concept not found.</div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="p-8 lg:p-12 max-w-4xl">
        <Link href="/student/dashboard" className="btn-ghost mb-6 -ml-2">
          <ArrowLeft size={16} /> Back to home
        </Link>

        <h1 className="text-3xl font-bold text-text">{concept.name}</h1>

        <div className="mt-6 card p-6">
          {loadingExplanation ? (
            <div className="flex items-center gap-2 text-muted">
              <Loader2 size={16} className="animate-spin" /> Preparing your lesson...
            </div>
          ) : (
            <>
              <div className="lesson-content whitespace-pre-wrap">{explanation}</div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => loadExplanation(true)} className="btn-secondary text-sm">
                  <RefreshCw size={14} /> Explain differently
                </button>
                <button onClick={() => speakText(explanation)} className="btn-ghost text-sm">
                  <Volume2 size={14} /> Read aloud
                </button>
              </div>
            </>
          )}
        </div>

        {concept.isVisual && concept.desmosExpression && (
          <div className="mt-6">
            <DesmosGraph expression={concept.desmosExpression} title="Visual aid" />
          </div>
        )}

        {currentProblem && (
          <div className="mt-8 card p-6">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-sage">
              Practice {currentIndex + 1} of {problems.length}
            </div>
            <p className="text-lg font-medium text-text">{currentProblem.question}</p>

            {currentProblem.options ? (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {currentProblem.options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setAnswer(opt)}
                    className={`rounded-card border p-3 text-left text-sm transition-colors ${
                      answer === opt ? "border-sage bg-sage/10 text-text" : "border-border bg-surface-raised text-muted hover:border-sage/50"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="input-field mt-4"
                placeholder="Your answer..."
                onKeyDown={(e) => e.key === "Enter" && submitAnswer()}
              />
            )}

            {!feedback && (
              <button
                onClick={submitAnswer}
                disabled={submitting || !answer.trim()}
                className="btn-primary mt-4"
              >
                {submitting ? "Checking..." : "Submit Answer"}
              </button>
            )}

            {feedback && (
              <div className={`mt-4 ${feedback.type === "correct" ? "feedback-correct" : "feedback-needs-work"}`}>
                <div className="flex items-start gap-2">
                  {feedback.type === "correct" ? <CheckCircle size={18} /> : <HelpCircle size={18} />}
                  <p className="text-sm whitespace-pre-wrap">{feedback.message}</p>
                </div>
                {currentIndex < problems.length - 1 ? (
                  <button onClick={nextProblem} className="btn-primary mt-4 text-sm">
                    Next Problem
                  </button>
                ) : assessment?.readyToAdvance ? (
                  <Link href="/student/dashboard" className="btn-primary mt-4 inline-flex text-sm">
                    Concept mastered — Continue journey!
                  </Link>
                ) : (
                  <button onClick={nextProblem} className="btn-secondary mt-4 text-sm">
                    Keep practicing
                  </button>
                )}
              </div>
            )}

            {assessment && (
              <div className="mt-4 rounded-card border border-border bg-surface-raised p-3 text-xs text-muted">
                Mastery: {assessment.masteryCurrent}% · Next: {assessment.nextAction.replace(/-/g, " ")}
                {assessment.specificGap && (
                  <div className="mt-1 text-attention">Focus: {assessment.specificGap}</div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
