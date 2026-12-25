import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { MOCK_BRIEFING } from "@/lib/mock-data";
import { getDashboardMetrics, getUserRiskEvents } from "@/lib/db";
import { generateBriefingSummary } from "@/lib/claude";
import type { BriefingData } from "@/types";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const metrics = await getDashboardMetrics(user.id);
  const events = await getUserRiskEvents(user.id, 10);

  const aiSummary = await generateBriefingSummary(
    user.id,
    events.map((e) => ({ supplier_name: e.supplier_name, title: e.title, severity: e.severity })),
    metrics
  );

  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  let briefing: BriefingData;

  if (user.is_demo) {
    briefing = {
      ...MOCK_BRIEFING,
      date,
      executive_summary: aiSummary || MOCK_BRIEFING.executive_summary,
    };
  } else {
    const criticalAlerts = events.filter((e) => e.severity === "high");
    briefing = {
      date,
      executive_summary:
        aiSummary ||
        (events.length === 0
          ? "No new risk signals detected across your supplier network."
          : `${events.length} recent risk signal(s) detected. Review critical alerts below.`),
      critical_alerts: criticalAlerts,
      changed_risk_levels: [],
      action_items: events.slice(0, 5).map((e) => `Review ${e.supplier_name}: ${e.title}`),
      all_clear:
        metrics.highRiskSuppliers === 0
          ? ["No high-risk suppliers in your network"]
          : [],
    };
  }

  return NextResponse.json({ briefing });
}
