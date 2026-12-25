import { NextResponse } from "next/server";
import { requireAuthUser, setSessionCookie } from "@/lib/auth/session";
import { stripe, PLANS, type PlanKey } from "@/lib/stripe";
import { getUserById, updateUser } from "@/lib/db";
import type Stripe from "stripe";

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const { plan } = (await request.json()) as { plan: PlanKey };
  const planConfig = PLANS[plan];
  if (!planConfig) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  if (plan === "enterprise") {
    return NextResponse.json({
      contact: true,
      message: "Contact sales@talentmap.ai for Enterprise pricing",
    });
  }

  if (!stripe || !planConfig.priceId) {
    const updated = await updateUser(user.id, {
      subscription_tier: plan,
      subscription_status: "active",
      subscription_expires_at: new Date(Date.now() + 30 * 86400000).toISOString(),
    });
    if (updated) await setSessionCookie(updated);
    return NextResponse.json({
      demo: true,
      message: "Plan activated (no Stripe keys configured)",
      user: updated,
    });
  }

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: planConfig.priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/billing?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/billing?canceled=true`,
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
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const stored = (await getUserById(user.id)) || user;

  return NextResponse.json({
    plans: PLANS,
    current: {
      tier: stored.subscription_tier,
      status: stored.subscription_status,
      expires_at: stored.subscription_expires_at,
      trial_ends_at: stored.trial_ends_at,
    },
  });
}
