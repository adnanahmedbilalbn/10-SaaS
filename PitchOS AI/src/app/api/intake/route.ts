import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import {
  getCompanyProfile,
  saveIntake,
  generateMockNarrative,
  generateMockInvestors,
  generateMockDeck,
  generateMockQA,
  saveNarrative,
  saveInvestors,
  saveDeck,
  saveQA,
} from "@/lib/db";
import type { IntakeAnswers } from "@/types";
import { generateNarrative } from "@/lib/claude";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const profile = await getCompanyProfile(auth.user.id);
  return NextResponse.json({ intake: profile.intake, complete: profile.intake_complete });
}

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const body = await request.json();
  const { draft, ...answers } = body as IntakeAnswers & { draft?: boolean };

  const intake = answers as IntakeAnswers;
  await saveIntake(user.id, intake);

  if (draft) {
    return NextResponse.json({ saved: true });
  }

  let narrative = await generateNarrative(user.id, intake);
  if (!narrative) narrative = generateMockNarrative(intake);
  await saveNarrative(user.id, narrative);

  const investors = generateMockInvestors(intake);
  await saveInvestors(user.id, investors);

  const deck = generateMockDeck(narrative);
  await saveDeck(user.id, deck);

  const qa = generateMockQA(intake);
  await saveQA(user.id, qa);

  return NextResponse.json({ success: true, narrative, investors, deck, qa });
}
