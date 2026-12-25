import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getContentCalendar } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const calendar = await getContentCalendar(auth.user.id);
  return NextResponse.json({ calendar });
}
