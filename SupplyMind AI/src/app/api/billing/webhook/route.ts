import { NextResponse } from "next/server";
import { stripe, type PlanKey } from "@/lib/stripe";
import { getUserById, getUserByStripeCustomer, updateUser } from "@/lib/db";
import type Stripe from "stripe";

export async function POST(request: Request) {
  if (!stripe) {
    return NextResponse.json({ received: true, demo: true });
  }

  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const userId = session.metadata?.user_id || session.client_reference_id;
    const plan = session.metadata?.plan as PlanKey | undefined;
    const customerId =
      typeof session.customer === "string" ? session.customer : session.customer?.id || null;

    if (userId && plan) {
      await updateUser(userId, {
        subscription_tier: plan,
        subscription_status: "active",
        stripe_customer_id: customerId,
        subscription_expires_at: null,
      });
    }
  }

  if (event.type === "customer.subscription.updated") {
    const sub = event.data.object;
    const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer?.id;
    const userId = sub.metadata?.user_id;
    const plan = sub.metadata?.plan as PlanKey | undefined;

    let user = userId ? await getUserById(userId) : null;
    if (!user && customerId) user = await getUserByStripeCustomer(customerId);

    if (user) {
      await updateUser(user.id, {
        subscription_status:
          sub.status === "active" || sub.status === "trialing" ? sub.status : "canceled",
        subscription_tier: plan || user.subscription_tier,
        subscription_expires_at: (sub as Stripe.Subscription & { current_period_end?: number })
          .current_period_end
          ? new Date(
              (sub as Stripe.Subscription & { current_period_end: number }).current_period_end * 1000
            ).toISOString()
          : null,
      });
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object;
    const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer?.id;
    if (customerId) {
      const user = await getUserByStripeCustomer(customerId);
      if (user) {
        await updateUser(user.id, {
          subscription_status: "canceled",
          subscription_tier: null,
        });
      }
    }
  }

  if (event.type === "invoice.payment_failed") {
    const invoice = event.data.object;
    const customerId =
      typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
    if (customerId) {
      const user = await getUserByStripeCustomer(customerId);
      if (user) {
        await updateUser(user.id, { subscription_status: "past_due" });
      }
    }
  }

  return NextResponse.json({ received: true });
}
