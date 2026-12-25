import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { generateReviewDraft, getReviews, updateReview } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const reviews = await getReviews(auth.user.id);
  return NextResponse.json({ reviews });
}

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const { reviewId, action, response } = await request.json();

  if (action === "publish" && reviewId && response) {
    await updateReview(auth.user.id, reviewId, { status: "responded", response });
    return NextResponse.json({ success: true });
  }

  if (!reviewId) {
    return NextResponse.json({ error: "Review id required" }, { status: 400 });
  }

  const draft = await generateReviewDraft(auth.user.id, reviewId);
  if (!draft) return NextResponse.json({ error: "Review not found" }, { status: 404 });

  return NextResponse.json({ draft });
}
