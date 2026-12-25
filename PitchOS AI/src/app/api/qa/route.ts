import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getCompanyProfile, saveQA, generateMockQA } from "@/lib/db";
import { generateQAAnswer } from "@/lib/claude";
import { VC_QUESTIONS } from "@/lib/mock-data";
import type { QAItem } from "@/types";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const profile = await getCompanyProfile(auth.user.id);
  return NextResponse.json({ qa: profile.qa });
}

export async function POST() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const profile = await getCompanyProfile(user.id);
  if (!profile.intake) {
    return NextResponse.json({ error: "Complete intake first" }, { status: 400 });
  }

  const baseQA = generateMockQA(profile.intake);
  const additional: QAItem[] = [];

  for (const question of VC_QUESTIONS.slice(5, 10)) {
    const answer = await generateQAAnswer(user.id, question, profile.intake);
    additional.push({
      id: `qa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      question,
      answer: answer || `Based on our profile: ${profile.intake.one_liner}. We have strong traction and a clear path to market leadership.`,
      category: "General VC",
    });
  }

  const qa = [...baseQA, ...additional];
  await saveQA(user.id, qa);
  return NextResponse.json({ qa });
}
