import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserReviews } from "@/lib/db";

export async function GET(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const { searchParams } = new URL(request.url);
  const rating = searchParams.get("rating");
  const sentiment = searchParams.get("sentiment");
  const source = searchParams.get("source");
  const status = searchParams.get("status");
  const sort = searchParams.get("sort") || "recent";

  let reviews = await getUserReviews(user.id);

  if (rating) reviews = reviews.filter((r) => r.rating === parseInt(rating));
  if (sentiment) reviews = reviews.filter((r) => r.sentiment === sentiment);
  if (source) reviews = reviews.filter((r) => r.source === source);
  if (status) reviews = reviews.filter((r) => r.status === status);

  if (sort === "lowest") reviews.sort((a, b) => a.rating - b.rating);
  else if (sort === "unresponded") reviews.sort((a, b) => (a.status === "new" ? -1 : 1));
  else reviews.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return NextResponse.json({ reviews });
}
