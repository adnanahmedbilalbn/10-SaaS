import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getDashboard } from "@/lib/db";
import { MOCK_DASHBOARD } from "@/lib/mock-data";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const dashboard = await getDashboard(auth.user.id);
  return NextResponse.json(dashboard ?? { ...MOCK_DASHBOARD, greeting: `Good morning, ${auth.user.owner_first_name || "there"}` });
}
