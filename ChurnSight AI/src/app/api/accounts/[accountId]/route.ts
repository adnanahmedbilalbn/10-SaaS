import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getAccountActivities, getUserAccount } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: { accountId: string } }
) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const account = await getUserAccount(auth.user.id, params.accountId);
  if (!account) return NextResponse.json({ error: "Account not found" }, { status: 404 });

  const activities = await getAccountActivities(auth.user.id, params.accountId);

  return NextResponse.json({ account, activities });
}
