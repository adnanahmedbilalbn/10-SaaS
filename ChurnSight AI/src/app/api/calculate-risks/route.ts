import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { recalculateUserRisks } from "@/lib/db";

export async function POST() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const accounts = await recalculateUserRisks(auth.user.id);
  const atRisk = accounts.filter((a) => a.risk_score >= 50).length;
  const critical = accounts.filter((a) => a.risk_score >= 70).length;

  return NextResponse.json({
    calculated: accounts.length,
    at_risk: atRisk,
    critical,
    accounts,
    completed_at: new Date().toISOString(),
  });
}
