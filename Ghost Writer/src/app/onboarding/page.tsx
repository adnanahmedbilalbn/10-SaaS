"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { SuccessState } from "@/components/SuccessState";
import type { OnboardingStep1, VoiceInterviewAnswers } from "@/types";

const INTERVIEW_QUESTIONS = [
  {
    key: "belief" as const,
    question: "What's a belief you hold that most people in your industry disagree with?",
  },
  {
    key: "failure" as const,
    question: "Describe your biggest professional failure in 2 sentences",
  },
  {
    key: "advice" as const,
    question: "What advice do you give people who ask your opinion most often?",
  },
  {
    key: "annoyance" as const,
    question: "What trend in your field annoys you?",
  },
  {
    key: "success" as const,
    question: "What does success actually mean to you?",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [step1, setStep1] = useState<OnboardingStep1>({
    full_name: "",
    industry: "",
    target_audience: "",
    content_goals: "",
  });

  const [answers, setAnswers] = useState<VoiceInterviewAnswers>({
    belief: "",
    failure: "",
    advice: "",
    annoyance: "",
    success: "",
  });

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleInterviewNext = () => {
    if (currentQuestion < INTERVIEW_QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/voice-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step1, answers }),
      });
      if (res.ok) {
        setComplete(true);
        setTimeout(() => router.push("/dashboard"), 2000);
      }
    } catch {
      // Demo mode — proceed anyway
      setComplete(true);
      setTimeout(() => router.push("/dashboard"), 2000);
    } finally {
      setLoading(false);
    }
  };

  const currentQ = INTERVIEW_QUESTIONS[currentQuestion];
  const progress = step === 1 ? 20 : 20 + ((currentQuestion + 1) / INTERVIEW_QUESTIONS.length) * 80;

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-2xl px-6 py-12 lg:px-8">
        <div className="mb-10">
          <Logo />
        </div>

        <div className="mb-10 rounded-2xl border border-line bg-card p-8 shadow-soft">
          <div className="mb-3 flex justify-between text-xs font-medium text-muted">
            <span>Voice DNA Setup</span>
            <span className="text-accent">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-canvas">
            <div className="h-2 rounded-full bg-accent transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {complete ? (
          <div className="py-16">
            <SuccessState message="Voice DNA captured. Redirecting to your dashboard..." />
          </div>
        ) : step === 1 ? (
          <div className="rounded-2xl border border-line bg-card p-8 shadow-soft">
            <span className="section-label">Step 1 of 2</span>
            <h1 className="mb-2 font-display text-3xl text-ink">Tell us about yourself</h1>
            <p className="mb-8 text-sm text-muted">
              Basic context so your ghostwriter understands your world
            </p>
            <form onSubmit={handleStep1Submit} className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-ink">Full Name</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={step1.full_name}
                  onChange={(e) => setStep1({ ...step1, full_name: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-ink">Industry</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  placeholder="e.g. SaaS, Consulting, Finance"
                  value={step1.industry}
                  onChange={(e) => setStep1({ ...step1, industry: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-ink">Target Audience</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  placeholder="e.g. Founders, C-suite executives"
                  value={step1.target_audience}
                  onChange={(e) => setStep1({ ...step1, target_audience: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-ink">Content Goals</label>
                <textarea
                  required
                  rows={3}
                  className="input-field resize-none"
                  placeholder="What do you want your content to achieve?"
                  value={step1.content_goals}
                  onChange={(e) => setStep1({ ...step1, content_goals: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                Continue to Voice Interview
              </button>
            </form>
          </div>
        ) : (
          <div className="rounded-2xl border border-line bg-card p-8 shadow-soft">
            <span className="section-label">Step 2 of 2</span>
            <h1 className="mb-2 font-display text-3xl text-ink">Voice Interview</h1>
            <p className="mb-8 text-sm text-muted">
              Question {currentQuestion + 1} of {INTERVIEW_QUESTIONS.length} — answer honestly
            </p>
            <div className="mb-8">
              <p className="mb-6 rounded-xl bg-accent-soft p-5 font-display text-xl leading-relaxed text-ink">
                {currentQ.question}
              </p>
              <textarea
                rows={5}
                required
                className="input-field resize-none"
                placeholder="Type your answer or use voice input..."
                value={answers[currentQ.key]}
                onChange={(e) => setAnswers({ ...answers, [currentQ.key]: e.target.value })}
              />
            </div>
            <div className="flex gap-4">
              {currentQuestion > 0 && (
                <button
                  type="button"
                  className="btn-secondary flex-1"
                  onClick={() => setCurrentQuestion(currentQuestion - 1)}
                >
                  Back
                </button>
              )}
              <button
                type="button"
                className="btn-primary flex-1"
                disabled={!answers[currentQ.key].trim() || loading}
                onClick={handleInterviewNext}
              >
                {loading
                  ? "Analyzing your voice..."
                  : currentQuestion < INTERVIEW_QUESTIONS.length - 1
                    ? "Next Question"
                    : "Build My Voice DNA"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
