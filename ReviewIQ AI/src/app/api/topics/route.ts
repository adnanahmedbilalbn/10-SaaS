import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserClusters, getCluster } from "@/lib/db";

export async function GET(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (id) {
    const cluster = await getCluster(user.id, id);
    if (!cluster) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ cluster });
  }

  const sort = searchParams.get("sort") || "count";
  let clusters = await getUserClusters(user.id);

  if (sort === "negative") clusters.sort((a, b) => a.avg_sentiment - b.avg_sentiment);
  else if (sort === "trending_up") clusters.sort((a, b) => b.trend_percent - a.trend_percent);
  else if (sort === "trending_down") clusters.sort((a, b) => a.trend_percent - b.trend_percent);
  else clusters.sort((a, b) => b.review_count - a.review_count);

  return NextResponse.json({ clusters });
}
