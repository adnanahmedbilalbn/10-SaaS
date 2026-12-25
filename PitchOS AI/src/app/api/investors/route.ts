import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import {
  getCompanyProfile,
  saveInvestors,
  generateMockInvestors,
} from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const profile = await getCompanyProfile(auth.user.id);
  return NextResponse.json({ investors: profile.investors });
}

export async function POST() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const profile = await getCompanyProfile(user.id);
  if (!profile.intake) {
    return NextResponse.json({ error: "Complete intake first" }, { status: 400 });
  }

  const investors = generateMockInvestors(profile.intake);
  await saveInvestors(user.id, investors);
  return NextResponse.json({ investors });
}
