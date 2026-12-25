import { NextResponse } from "next/server";
import { stripe, type PlanKey } from "@/lib/stripe";
import { updateUser, getUserByStripeCustomer } from "@/lib/db";
import { getProfileById } from "@/lib/db/supabase-db";
import type Stripe from "stripe";

async function resolveUser(userId?: string | null, customerId?: string | null) {
  if (userId) {
    const profile = await getProfileById(userId);
    return profile ? { id: profile.id } : null;
  }
  if (customerId) {
    const user = await getUserByStripeCustomer(customerId);
    return user ? { id: user.id } : null;
  }
  return null;
}

export async function POST(request: Request) {
  if (!stripe) return NextResponse.json({ received: true, demo: true });

  const body = await request.text();
  const sig = request.headers.get("stripe-signature");
  if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const user = await resolveUser(
      session.metadata?.user_id || session.client_reference_id,
      typeof session.customer === "string" ? session.customer : session.customer?.id
    );
    const plan = session.metadata?.plan as PlanKey | undefined;
    if (user && plan) {
      await updateUser(user.id, {
        subscription_tier: plan,
        subscription_status: "active",
        stripe_customer_id:
          typeof session.customer === "string" ? session.customer : session.customer?.id || null,
      });
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer?.id;
    const user = await resolveUser(sub.metadata?.user_id, customerId);
    if (user) {
      await updateUser(user.id, { subscription_status: "canceled", subscription_tier: null });
    }
  }

  return NextResponse.json({ received: true });
}
