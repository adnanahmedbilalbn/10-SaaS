import { NextResponse } from "next/server";
import { requireAuthUser, setSessionCookie } from "@/lib/auth/session";
import { completeSetup } from "@/lib/db";
import type { BusinessContext } from "@/types";

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const body = await request.json();
  const context: Partial<BusinessContext> = {
    cuisine_or_service: body.cuisine_or_service,
    price_point: body.price_point,
    unique_selling_points: body.unique_selling_points,
    target_customer: body.target_customer,
    slowest_days_times: body.slowest_days_times,
  };

  const updated = await completeSetup(auth.user.id, context);
  if (!updated) return NextResponse.json({ error: "Setup failed" }, { status: 500 });

  await setSessionCookie(updated);
  return NextResponse.json({ user: updated, redirect: "/dashboard" });
}
