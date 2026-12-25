import { NextResponse } from "next/server";
import { analyzeTopPosts } from "@/lib/claude";
import { requireAuthUser } from "@/lib/auth/session";
import { getPosts, getDemoPosts } from "@/lib/db";

export async function POST() {
  try {
    const auth = await requireAuthUser();
    if ("response" in auth) return auth.response;

    const posts = auth.user.is_demo ? getDemoPosts() : await getPosts(auth.user.id);
    const topPosts = posts
      .filter((p) => p.status === "published" || p.published_at || p.voice_score)
      .slice(0, 5)
      .map((p) => ({
        title: p.title,
        content: p.content,
        engagement_rate: ((p.voice_score ?? 70) / 25) + 1.5,
      }));

    if (topPosts.length === 0) {
      return NextResponse.json({
        insights:
          "Publish a few posts with strong voice scores first — then we can analyze what's resonating with your audience.",
      });
    }

    const insights = await analyzeTopPosts(topPosts);
    return NextResponse.json({ insights });
  } catch (error) {
    console.error("Insights error:", error);
    return NextResponse.json({ error: "Failed to analyze" }, { status: 500 });
  }
}
