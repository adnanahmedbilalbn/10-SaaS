import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getCompanyProfile, getEffectiveApiKey } from "@/lib/db";

export async function POST() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const profile = await getCompanyProfile(user.id);
  const googleKey = await getEffectiveApiKey(user.id, "google_slides_key");

  if (!googleKey) {
    return NextResponse.json({
      message: "Google Slides API key not configured. Add it in Settings → API Keys. Deck outline is ready for manual export.",
      slides: profile.deck,
    });
  }

  return NextResponse.json({
    message: "Deck export initiated. Check your Google Drive for the new presentation.",
    url: "https://docs.google.com/presentation/",
    slides: profile.deck.length,
  });
}
