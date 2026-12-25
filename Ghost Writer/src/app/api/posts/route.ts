import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getPosts, getUserById, getDemoPosts, getDemoStats } from "@/lib/db";
import { MOCK_STATS } from "@/lib/mock-data";

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (session.is_demo) {
    return NextResponse.json({
      posts: getDemoPosts(),
      stats: getDemoStats(),
    });
  }

  const posts = await getPosts(session.id);
  const user = await getUserById(session.id);

  return NextResponse.json({
    posts,
    stats: {
      ...MOCK_STATS,
      postsPublishedThisMonth: posts.filter((p) => p.status === "published").length,
      profileViews: 0,
      avgEngagementRate: 0,
    },
    user: user ? { onboarding_complete: user.onboarding_complete } : null,
  });
}
