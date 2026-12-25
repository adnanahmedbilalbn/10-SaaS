import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserAccounts } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const accounts = await getUserAccounts(auth.user.id);
  const currentMrr = accounts.reduce((s, a) => s + a.mrr, 0);
  const atRiskMrr = accounts.filter((a) => a.risk_score >= 50).reduce((s, a) => s + a.mrr, 0);

  return NextResponse.json({
    current_mrr: currentMrr,
    predicted_30: Math.round(currentMrr * 0.938),
    predicted_60: Math.round(currentMrr * 0.912),
    predicted_90: Math.round(currentMrr * 0.885),
    at_risk_mrr: atRiskMrr,
    saved_scenario_mrr: Math.round(currentMrr + atRiskMrr * 0.5),
    cohorts: [
      { segment: "Enterprise (500+ seats)", churn_rate: 4.2, count: 12 },
      { segment: "Growth (50-500 seats)", churn_rate: 8.7, count: 34 },
      { segment: "Starter (<50 seats)", churn_rate: 14.1, count: 89 },
      { segment: "Annual contracts", churn_rate: 6.3, count: 45 },
      { segment: "Monthly contracts", churn_rate: 11.8, count: 90 },
    ],
    waterfall: [
      { month: "Jul", mrr: currentMrr, at_risk: atRiskMrr * 0.3 },
      { month: "Aug", mrr: currentMrr * 0.97, at_risk: atRiskMrr * 0.5 },
      { month: "Sep", mrr: currentMrr * 0.95, at_risk: atRiskMrr * 0.7 },
      { month: "Oct", mrr: currentMrr * 0.93, at_risk: atRiskMrr },
    ],
  });
}
