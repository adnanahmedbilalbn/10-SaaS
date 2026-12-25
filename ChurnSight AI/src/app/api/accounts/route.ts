import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserAccounts } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const accounts = (await getUserAccounts(auth.user.id)).sort(
    (a, b) => b.risk_score - a.risk_score
  );
  return NextResponse.json({ accounts });
}
