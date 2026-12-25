import { NextResponse } from "next/server";
import { requireAuthUser, setSessionCookie } from "@/lib/auth/session";
import { stripe, PLANS, type PlanKey } from "@/lib/stripe";
import { updateUser } from "@/lib/db";
import { getProfileById } from "@/lib/db/supabase-db";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(request: Request) {
  const auth = await requireAuthUser("teacher");
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const { plan } = (await request.json()) as { plan: PlanKey };
  const planConfig = PLANS[plan];
  if (!planConfig) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  if (plan === "district") {
    return NextResponse.json({ message: "Contact sales@classroomos.ai for district pricing" });
  }

  if (!stripe || !planConfig.priceId) {
    const updated = await updateUser(user.id, {
      subscription_tier: plan,
      subscription_status: "active",
      subscription_expires_at: new Date(Date.now() + 30 * 86400000).toISOString(),
    });
    if (updated) await setSessionCookie(updated);
    return NextResponse.json({ demo: true, message: "Plan activated", user: updated });
  }

  const sessionParams: import("stripe").Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: planConfig.priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/teacher/dashboard?billing=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/teacher/dashboard?billing=canceled`,
    client_reference_id: user.id,
    metadata: { user_id: user.id, plan },
    subscription_data: { metadata: { user_id: user.id, plan } },
  };

  if (user.stripe_customer_id) {
    sessionParams.customer = user.stripe_customer_id;
  } else {
    sessionParams.customer_email = user.email;
  }

  const session = await stripe.checkout.sessions.create(sessionParams);
  return NextResponse.json({ url: session.url });
}

export async function GET() {
  const auth = await requireAuthUser("teacher");
  if ("response" in auth) return auth.response;

  let tier = null;
  let status = null;
  let expires_at = null;
  let trial_ends_at = null;

  if (isSupabaseConfigured()) {
    const profile = await getProfileById(auth.user.id);
    tier = profile?.subscription_tier;
    status = profile?.subscription_status;
    expires_at = profile?.subscription_expires_at;
    trial_ends_at = profile?.trial_ends_at;
  }

  return NextResponse.json({
    plans: PLANS,
    current: { tier, status, expires_at, trial_ends_at },
  });
}
