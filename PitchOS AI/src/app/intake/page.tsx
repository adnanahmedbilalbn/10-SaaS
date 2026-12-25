"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { INTAKE_QUESTIONS } from "@/lib/mock-data";
import type { IntakeAnswers } from "@/types";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

const emptyIntake: Partial<IntakeAnswers> = {
  target_investor_type: "vc",
  geography: "us",
  stage: "seed",
};

export default function IntakePage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<IntakeAnswers>>(emptyIntake);
  const [oneLiner, setOneLiner] = useState("");
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetch("/api/intake")
      .then((r) => r.json())
      .then((data) => {
        if (data.intake) {
          setAnswers(data.intake);
          setOneLiner(data.intake.one_liner || "");
        }
      })
      .catch(() => {});
  }, []);

  const question = INTAKE_QUESTIONS[step];
  const progress = ((step + 1) / INTAKE_QUESTIONS.length) * 100;

  function getValue(): string {
    if (question.type === "combined") {
      return (answers.company_name || "") + (oneLiner ? `\n${oneLiner}` : "");
    }
    const field = question.field as keyof IntakeAnswers;
    return String(answers[field] || "");
  }

  function setValue(val: string) {
    if (question.type === "combined") {
      const lines = val.split("\n");
      setAnswers({ ...answers, company_name: lines[0] || "", one_liner: lines[1] || oneLiner });
      if (lines[1]) setOneLiner(lines[1]);
      else if (lines[0] && !lines[1]) setAnswers({ ...answers, company_name: lines[0] });
      return;
    }
    const field = question.field as keyof IntakeAnswers;
    setAnswers({ ...answers, [field]: val });
  }

  async function handleNext() {
    if (step < INTAKE_QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      setGenerating(true);
      const payload = { ...answers, one_liner: oneLiner || answers.one_liner || "" } as IntakeAnswers;
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setGenerating(false);
      if (res.ok) router.push("/narrative");
    }
  }

  async function handleSaveDraft() {
    setLoading(true);
    const payload = { ...answers, one_liner: oneLiner || answers.one_liner || "" };
    await fetch("/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, draft: true }),
    });
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-obsidian">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-muted">
            <span>Question {step + 1} of {INTAKE_QUESTIONS.length}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <div className="match-bar mt-2">
            <div className="match-bar-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="card p-8">
          <h2 className="font-display text-2xl font-bold text-text">{question.label}</h2>
          {"sublabel" in question && question.sublabel && (
            <p className="mt-2 text-sm text-muted">{question.sublabel}</p>
          )}

          <div className="mt-6">
            {question.type === "select" ? (
              <select
                className="input-field"
                value={String(answers[question.field as keyof IntakeAnswers] || "")}
                onChange={(e) => setAnswers({ ...answers, [question.field]: e.target.value })}
              >
                {question.options?.map((opt) => (
                  <option key={opt} value={opt}>{opt.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}</option>
                ))}
              </select>
            ) : question.type === "combined" ? (
              <div className="space-y-4">
                <input
                  className="input-field"
                  placeholder="Company name"
                  value={answers.company_name || ""}
                  onChange={(e) => setAnswers({ ...answers, company_name: e.target.value })}
                />
                <input
                  className="input-field"
                  placeholder="One-line description"
                  value={oneLiner}
                  onChange={(e) => setOneLiner(e.target.value)}
                />
              </div>
            ) : (
              <textarea
                className="input-field min-h-[160px] resize-y"
                placeholder={question.placeholder}
                value={String(answers[question.field as keyof IntakeAnswers] || "")}
                onChange={(e) => setAnswers({ ...answers, [question.field]: e.target.value })}
              />
            )}
          </div>

          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(Math.max(0, step - 1))}
              disabled={step === 0}
              className="btn-ghost disabled:opacity-30"
            >
              <ArrowLeft size={16} /> Back
            </button>
            <div className="flex gap-3">
              <button type="button" onClick={handleSaveDraft} disabled={loading} className="btn-secondary text-sm py-2">
                Save Draft
              </button>
              <button type="button" onClick={handleNext} disabled={generating} className="btn-primary text-sm py-2">
                {generating ? (
                  <><Sparkles size={16} className="animate-pulse" /> Generating...</>
                ) : step === INTAKE_QUESTIONS.length - 1 ? (
                  <>Generate Narrative <Sparkles size={16} /></>
                ) : (
                  <>Next <ArrowRight size={16} /></>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
