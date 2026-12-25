import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import {
  getDashboardMetrics,
  getChartData,
  getTopicCloud,
  getUserClusters,
} from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  return NextResponse.json({
    metrics: await getDashboardMetrics(user.id),
    chartData: await getChartData(user.id),
    topicCloud: await getTopicCloud(user.id),
    clusters: await getUserClusters(user.id),
  });
}
