import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getPost, updatePost } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const auth = await requireAuthUser();
    if ("response" in auth) return auth.response;

    const { postId, content, platform, scheduledAt } = await request.json();

    if (!content || !platform) {
      return NextResponse.json({ error: "Missing content or platform" }, { status: 400 });
    }

    if (postId && !auth.user.is_demo) {
      const existing = await getPost(auth.user.id, postId);
      if (!existing) {
        return NextResponse.json({ error: "Post not found" }, { status: 404 });
      }

      const now = new Date().toISOString();
      await updatePost(auth.user.id, postId, {
        content,
        platform,
        status: scheduledAt ? "scheduled" : "published",
        scheduled_at: scheduledAt || null,
        published_at: scheduledAt ? null : now,
      });
    }

    // LinkedIn API integration placeholder
    if (process.env.LINKEDIN_ACCESS_TOKEN && platform === "linkedin") {
      // const response = await fetch("https://api.linkedin.com/v2/ugcPosts", { ... });
    }

    // Twitter API integration placeholder
    if (process.env.TWITTER_BEARER_TOKEN && platform === "twitter") {
      // const response = await fetch("https://api.twitter.com/2/tweets", { ... });
    }

    return NextResponse.json({
      success: true,
      postId,
      platform,
      scheduledAt: scheduledAt || null,
      publishedAt: scheduledAt ? null : new Date().toISOString(),
      message: scheduledAt ? "Post scheduled successfully" : "Post published successfully",
    });
  } catch (error) {
    console.error("Publish error:", error);
    return NextResponse.json({ error: "Failed to publish" }, { status: 500 });
  }
}
