import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-02-24.acacia" })
  : null;

export const PLANS = {
  starter: {
    name: "Starter",
    price: 14900,
    priceId: process.env.STRIPE_STARTER_PRICE_ID,
    suppliers: 25,
    features: [
      "Up to 25 suppliers monitored",
      "Daily risk briefing email",
      "Geopolitical & weather alerts",
      "Risk dashboard & world map",
      "Alternative supplier search",
    ],
  },
  growth: {
    name: "Growth",
    price: 39900,
    priceId: process.env.STRIPE_GROWTH_PRICE_ID,
    suppliers: 100,
    popular: true,
    features: [
      "Up to 100 suppliers monitored",
      "Real-time Slack alerts",
      "Multi-tier supplier mapping",
      "Board-ready risk reports",
      "Priority AI analysis",
      "CSV bulk import",
    ],
  },
  enterprise: {
    name: "Enterprise",
    price: 0,
    priceId: null,
    suppliers: -1,
    features: [
      "Unlimited suppliers",
      "Portfolio-wide dashboard",
      "CMMC compliance reports",
      "Custom integrations",
      "Dedicated account manager",
      "SLA & priority support",
    ],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
