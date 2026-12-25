import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getCompanyProfile, saveDeck, generateMockDeck } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const profile = await getCompanyProfile(auth.user.id);
  return NextResponse.json({ deck: profile.deck });
}

export async function POST() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const profile = await getCompanyProfile(user.id);
  const deck = generateMockDeck(profile.narrative);
  await saveDeck(user.id, deck);
  return NextResponse.json({ deck });
}
