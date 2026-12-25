import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getConcepts, getPracticeProblems } from "@/lib/db";

export async function GET(request: Request) {
  const auth = await requireAuthUser("student");
  if ("response" in auth) return auth.response;

  const conceptId = new URL(request.url).searchParams.get("conceptId") || "fraction-division";
  const [concepts, problems] = await Promise.all([
    getConcepts(),
    getPracticeProblems(conceptId),
  ]);
  const concept = concepts.find((c) => c.id === conceptId);
  return NextResponse.json({ concept, problems });
}
