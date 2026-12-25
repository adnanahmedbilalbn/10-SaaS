import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import {
  getUnrespondedReviews,
  generateMockResponse,
  updateReview,
  getUserById,
} from "@/lib/db";
import { generateReviewResponse } from "@/lib/claude";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const reviews = await getUnrespondedReviews(user.id);
  const stored = await getUserById(user.id);
  const appName = stored?.app_name || user.app_name || "Your App";

  const queue = await Promise.all(
    reviews.map(async (r) => {
      const aiResponse = await generateReviewResponse(user.id, r, appName);
      return {
        ...r,
        suggested_response: aiResponse ?? generateMockResponse(r, appName),
      };
    })
  );

  return NextResponse.json({ queue });
}

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const { review_id, action, response } = await request.json();

  if (action === "publish") {
    await updateReview(user.id, review_id, { status: "responded", response });
    return NextResponse.json({ success: true, message: "Response published" });
  }

  if (action === "skip") {
    await updateReview(user.id, review_id, { status: "archived" });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
