import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-02-24.acacia" })
  : null;

export const PLANS = {
  solo: {
    name: "Single Location",
    price: 7900,
    priceId: process.env.STRIPE_SOLO_PRICE_ID,
    features: ["1 business", "Review sync", "Content AI", "Local SEO reports"],
  },
  multi: {
    name: "Multi-Location",
    price: 19900,
    priceId: process.env.STRIPE_MULTI_PRICE_ID,
    popular: true,
    features: ["5 locations", "SMS campaigns", "SEO reports", "Competitor monitoring"],
  },
  chain: {
    name: "Chain",
    price: 0,
    priceId: null,
    features: ["Unlimited locations", "Custom integrations", "Dedicated support", "API access"],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
