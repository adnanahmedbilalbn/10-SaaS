import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-02-24.acacia" })
  : null;

export const PLANS = {
  starter: {
    name: "Starter",
    price: 4900,
    priceId: process.env.STRIPE_STARTER_PRICE_ID,
    posts: 5,
  },
  pro: {
    name: "Pro",
    price: 14900,
    priceId: process.env.STRIPE_PRO_PRICE_ID,
    posts: -1,
  },
  agency: {
    name: "Agency",
    price: 49900,
    priceId: process.env.STRIPE_AGENCY_PRICE_ID,
    seats: 10,
  },
} as const;
