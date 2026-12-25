import { NextResponse } from "next/server";
import { requireAuthUser, setSessionCookie } from "@/lib/auth/session";
import { getLocalUser, updateUser } from "@/lib/db";
import { getProfileById } from "@/lib/db/supabase-db";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PLANS, stripe } from "@/lib/stripe";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  let user = auth.user;
  if (isSupabaseConfigured()) {
    const profile = await getProfileById(auth.user.id);
    if (profile) {
      user = { ...user, ...profile } as typeof user;
    }
  } else {
    const local = getLocalUser(auth.user.id);
    if (local) {
      const { password_hash, integrations, posts, ...rest } = local;
      void password_hash;
      void integrations;
      void posts;
      user = { ...user, ...rest };
    }
  }

  return NextResponse.json({
    tier: user.subscription_tier,
    status: user.subscription_status,
    expires_at: user.subscription_expires_at,
    trial_ends_at: user.trial_ends_at,
    is_demo: user.is_demo,
    plans: PLANS,
  });
}

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const session = auth.user;

  if (session.is_demo) {
    return NextResponse.json({ error: "Sign up for a real account to subscribe" }, { status: 403 });
  }

  const { plan } = await request.json();
  if (!plan || !PLANS[plan as keyof typeof PLANS]) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  if (!stripe || !process.env.STRIPE_SECRET_KEY) {
    const selected = plan as keyof typeof PLANS;
    const expires = new Date();
    expires.setMonth(expires.getMonth() + 1);
    const updated = await updateUser(session.id, {
      subscription_tier: selected,
      subscription_status: "active",
      subscription_expires_at: expires.toISOString(),
    });
    if (updated) await setSessionCookie(updated);
    return NextResponse.json({
      success: true,
      message: `Subscribed to ${PLANS[selected].name} (local mode — add Stripe keys for real billing)`,
    });
  }

  const planConfig = PLANS[plan as keyof typeof PLANS];
  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer_email: session.email,
    line_items: [{ price: planConfig.priceId!, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/settings/billing?success=1`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/settings/billing?canceled=1`,
    metadata: { user_id: session.id, plan },
    client_reference_id: session.id,
  });

  return NextResponse.json({ url: checkoutSession.url });
}

export async function DELETE() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const session = auth.user;

  if (session.is_demo) {
    return NextResponse.json({ error: "Demo accounts cannot cancel" }, { status: 403 });
  }

  if (stripe && session.stripe_customer_id) {
    const portal = await stripe.billingPortal.sessions.create({
      customer: session.stripe_customer_id,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/settings/billing`,
    });
    return NextResponse.json({ url: portal.url });
  }

  await updateUser(session.id, {
    subscription_status: "canceled",
    subscription_expires_at: new Date().toISOString(),
  });

  return NextResponse.json({
    success: true,
    message: "Subscription canceled. Access continues until period end.",
  });
}
