import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getConcepts, getPlacementQuestions, savePlacementResult } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser("student");
  if ("response" in auth) return auth.response;
  const questions = await getPlacementQuestions();
  return NextResponse.json({ questions });
}

export async function POST(request: Request) {
  const auth = await requireAuthUser("student");
  if ("response" in auth) return auth.response;

  const body = await request.json();
  const { answers } = body as { answers: { questionId: string; selected: number }[] };

  const PLACEMENT_QUESTIONS = await getPlacementQuestions();
  const CONCEPTS = await getConcepts();

  const results = answers.map((a) => {
    const q = PLACEMENT_QUESTIONS.find((pq) => pq.id === a.questionId);
    return {
      questionId: a.questionId,
      correct: q ? q.correct_index === a.selected : false,
      concept_id: q?.concept_id,
    };
  });

  const conceptScores: Record<string, { correct: number; total: number }> = {};
  results.forEach((r) => {
    if (!r.concept_id) return;
    if (!conceptScores[r.concept_id]) conceptScores[r.concept_id] = { correct: 0, total: 0 };
    conceptScores[r.concept_id].total++;
    if (r.correct) conceptScores[r.concept_id].correct++;
  });

  const startConcept =
    Object.entries(conceptScores).sort(
      ([, a], [, b]) => a.correct / Math.max(a.total, 1) - b.correct / Math.max(b.total, 1)
    )[0]?.[0] || "fraction-basics";

  const mastery = CONCEPTS.map((concept) => {
    const score = conceptScores[concept.id];
    if (!score) {
      return { concept_id: concept.id, status: "not_started" as const, mastery: 0, attempts: 0 };
    }
    const pct = Math.round((score.correct / score.total) * 100);
    const status =
      pct >= 80 ? ("mastered" as const) : pct >= 40 ? ("in_progress" as const) : ("not_started" as const);
    return { concept_id: concept.id, status, mastery: pct, attempts: score.total };
  });

  await savePlacementResult(auth.user.id, answers, mastery, startConcept);

  return NextResponse.json({
    results,
    conceptScores,
    startConcept,
    mastery,
    message: "Your learning map is ready! Here's where you'll start learning today.",
  });
}
