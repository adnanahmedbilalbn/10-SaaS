import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { updateUser, getUserByStripeCustomer } from "@/lib/db";
import { getProfileById } from "@/lib/db/supabase-db";
import type Stripe from "stripe";

async function resolveUser(userId?: string | null, customerId?: string | null) {
  if (userId) {
    const p = await getProfileById(userId);
    return p ? { id: p.id } : null;
  }
  if (customerId) {
    const u = await getUserByStripeCustomer(customerId);
    return u ? { id: u.id } : null;
  }
  return null;
}

export async function POST(request: Request) {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ received: true });
  }

  const body = await request.text();
  const sig = request.headers.get("stripe-signature");
  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const user = await resolveUser(
        session.metadata?.user_id || session.metadata?.userId || session.client_reference_id,
        typeof session.customer === "string" ? session.customer : session.customer?.id
      );
      const plan = session.metadata?.plan as "starter" | "pro" | "agency" | undefined;
      if (user && plan) {
        const expires = new Date();
        expires.setMonth(expires.getMonth() + 1);
        await updateUser(user.id, {
          subscription_tier: plan,
          subscription_status: "active",
          subscription_expires_at: expires.toISOString(),
          stripe_customer_id:
            typeof session.customer === "string" ? session.customer : null,
        });
      }
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const user = await resolveUser(
        sub.metadata?.user_id || sub.metadata?.userId,
        typeof sub.customer === "string" ? sub.customer : sub.customer?.id
      );
      if (user) {
        await updateUser(user.id, {
          subscription_status: "canceled",
          subscription_expires_at: new Date(sub.current_period_end * 1000).toISOString(),
        });
      }
      break;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const user = await resolveUser(
        invoice.metadata?.user_id || invoice.metadata?.userId,
        typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id
      );
      if (user) {
        await updateUser(user.id, { subscription_status: "past_due" });
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
