"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getTemplateById, US_STATES } from "@/lib/documents";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

export default function CreateDocumentPage({ params }: { params: { type: string } }) {
  const router = useRouter();
  const template = getTemplateById(params.type);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [generating, setGenerating] = useState(false);

  const visibleQuestions = useMemo(() => {
    if (!template) return [];
    return template.questions.filter((q) => {
      if (!q.conditional) return true;
      return answers[q.conditional.field] === q.conditional.value;
    });
  }, [template, answers]);

  if (!template) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-iron">
        <div className="text-center">
          <p className="text-muted">Document type not found</p>
          <Link href="/new" className="btn-primary mt-4 inline-flex">Back to templates</Link>
        </div>
      </div>
    );
  }

  const currentQ = visibleQuestions[step];
  const progress = ((step + 1) / visibleQuestions.length) * 100;

  function setAnswer(value: string | string[]) {
    if (!currentQ) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: value }));
  }

  function canProceed() {
    if (!currentQ) return false;
    const val = answers[currentQ.id];
    if (currentQ.type === "checkbox") return Array.isArray(val) && val.length > 0;
    return !!val;
  }

  async function generate() {
    if (!template) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/generate-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type_id: template.id,
          type: template.name,
          answers,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(`/document/${data.document.id}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Generation failed");
      setGenerating(false);
    }
  }

  function next() {
    if (step < visibleQuestions.length - 1) {
      setStep(step + 1);
    } else {
      generate();
    }
  }

  if (generating) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-iron">
        <Loader2 className="animate-spin text-gold" size={48} />
        <h2 className="mt-6 font-serif text-2xl text-parchment">Generating your document...</h2>
        <p className="mt-2 text-muted">Claude is drafting your {template.name}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-iron">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <Link href="/new" className="btn-ghost mb-8 gap-2">
          <ArrowLeft size={16} /> Back
        </Link>

        <div className="mb-2 flex items-center justify-between text-sm text-muted">
          <span>{template.name}</span>
          <span>Question {step + 1} of {visibleQuestions.length}</span>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-border">
          <div className="h-full bg-gold transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

        {currentQ && (
          <div className="mt-12 animate-fade-up">
            <h2 className="font-serif text-3xl font-semibold text-parchment">{currentQ.question}</h2>

            <div className="mt-8">
              {currentQ.type === "choice" && currentQ.options?.map((opt) => (
                <button
                  key={opt}
                  onClick={() => { setAnswer(opt); }}
                  className={`mb-3 block w-full rounded-card border p-4 text-left transition-all ${
                    answers[currentQ.id] === opt
                      ? "border-gold bg-gold/10 text-parchment"
                      : "border-border text-muted hover:border-gold/50"
                  }`}
                >
                  {opt}
                </button>
              ))}

              {currentQ.type === "state" && (
                <select
                  className="input-field"
                  value={(answers[currentQ.id] as string) || ""}
                  onChange={(e) => setAnswer(e.target.value)}
                >
                  <option value="">Select state...</option>
                  {US_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              )}

              {currentQ.type === "text" && (
                <textarea
                  className="input-field min-h-[120px] resize-none"
                  placeholder={currentQ.placeholder}
                  value={(answers[currentQ.id] as string) || ""}
                  onChange={(e) => setAnswer(e.target.value)}
                />
              )}

              {currentQ.type === "checkbox" && currentQ.options?.map((opt) => {
                const selected = (answers[currentQ.id] as string[]) || [];
                return (
                  <label key={opt} className="mb-3 flex cursor-pointer items-center gap-3 rounded-card border border-border p-4 hover:border-gold/50">
                    <input
                      type="checkbox"
                      checked={selected.includes(opt)}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...selected, opt]
                          : selected.filter((s) => s !== opt);
                        setAnswer(next);
                      }}
                      className="accent-gold"
                    />
                    <span className="text-parchment">{opt}</span>
                  </label>
                );
              })}
            </div>

            <div className="mt-10 flex justify-between">
              <button
                onClick={() => setStep(Math.max(0, step - 1))}
                disabled={step === 0}
                className="btn-secondary"
              >
                Previous
              </button>
              <button
                onClick={next}
                disabled={!canProceed()}
                className="btn-primary gap-2"
              >
                {step === visibleQuestions.length - 1 ? "Generate Document" : "Next"}
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
