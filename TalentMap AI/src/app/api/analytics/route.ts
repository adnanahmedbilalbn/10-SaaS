import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getAnalytics } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const analytics = await getAnalytics(auth.user.id);
  return NextResponse.json({ analytics });
}
