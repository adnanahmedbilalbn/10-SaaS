import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import {
  generateWithClaude,
  buildLessonExplanationPrompt,
  buildTutorSystemPrompt,
  buildAdaptiveAssessmentPrompt,
  buildEncouragementPrompt,
  parseAdaptiveAssessment,
  heuristicAssessment,
  getDemoLessonExplanation,
  getDemoTutorResponse,
} from "@/lib/claude";
import { getConceptById, getStudent } from "@/lib/db";
import type { ProblemAttempt } from "@/types";

export async function POST(request: Request) {
  const body = await request.json();
  const { action } = body;

  const roleForAction =
    action === "encourage" ? "teacher" : action === "tutor" || action === "explain" || action === "assess" ? "student" : undefined;
  const auth = await requireAuthUser(roleForAction);
  if ("response" in auth) return auth.response;

  switch (action) {
    case "explain": {
      const concept = getConceptById(body.conceptId);
      if (!concept) return NextResponse.json({ error: "Concept not found" }, { status: 404 });

      const prompt = buildLessonExplanationPrompt(concept.name, concept.grade, body.previousStruggle);
      let explanation = await generateWithClaude(prompt);
      if (!explanation) {
        explanation = getDemoLessonExplanation(body.conceptId, body.previousStruggle);
      }
      return NextResponse.json({ explanation });
    }

    case "tutor": {
      const concept = getConceptById(body.conceptId);
      const conceptName = concept?.name || "Math";
      const system = buildTutorSystemPrompt(body.grade || 7, conceptName);
      let response = await generateWithClaude(body.message, system);
      if (!response) {
        response = getDemoTutorResponse(body.message, conceptName);
      }
      return NextResponse.json({ response });
    }

    case "assess": {
      const history: ProblemAttempt[] = body.history || [];
      const concept = getConceptById(body.conceptId);
      const prompt = buildAdaptiveAssessmentPrompt(concept?.name || body.conceptId, history);
      const result = await generateWithClaude(prompt);
      const assessment = result ? parseAdaptiveAssessment(result) : heuristicAssessment(history);
      return NextResponse.json({ assessment });
    }

    case "encourage": {
      const student = await getStudent(auth.user.id, body.studentId);
      if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

      const recent = student.recent_sessions[0];
      const progress = recent
        ? `Worked on ${recent.concepts.join(", ")} with ${recent.performance}% performance`
        : "Just getting started";

      const prompt = buildEncouragementPrompt(student.name, progress);
      let note = await generateWithClaude(prompt);
      if (!note) {
        note = `Hey ${student.name.split(" ")[0]}! I noticed you've been putting in great effort on ${recent?.concepts[0] || "your lessons"}. Keep going — every step forward counts, and I'm here to help whenever you need it.`;
      }
      return NextResponse.json({ note });
    }

    default:
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }
}
