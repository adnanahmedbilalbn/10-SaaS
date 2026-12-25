import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getConcepts, getStudentForUser } from "@/lib/db";
import { getJourneyProgress, getRecommendedConcepts } from "@/lib/mock-data";

export async function GET() {
  const auth = await requireAuthUser("student");
  if ("response" in auth) return auth.response;

  const [student, concepts] = await Promise.all([
    getStudentForUser(auth.user.id),
    getConcepts(),
  ]);

  if (!student) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  return NextResponse.json({
    student,
    concepts,
    journey: getJourneyProgress(student),
    recommended: getRecommendedConcepts(student),
  });
}
