import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import {
  getCompanyProfile,
  updateInvestorStatus,
} from "@/lib/db";
import type { OutreachStatus } from "@/types";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const profile = await getCompanyProfile(auth.user.id);
  return NextResponse.json({ investors: profile.investors });
}

export async function PATCH(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const { investorId, status } = await request.json() as { investorId: string; status: OutreachStatus };
  const investor = await updateInvestorStatus(user.id, investorId, status);
  if (!investor) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ investor });
}
