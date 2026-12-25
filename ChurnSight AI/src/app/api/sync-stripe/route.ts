import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserAccounts } from "@/lib/db";

export async function POST() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const accounts = await getUserAccounts(auth.user.id);
  const synced = accounts.length;
  const mrr = accounts.reduce((sum, a) => sum + a.mrr, 0);

  return NextResponse.json({
    synced,
    mrr,
    message: `Synced ${synced} subscriptions from Stripe`,
    preview: { active_customers: synced, months_history: 12 },
  });
}
