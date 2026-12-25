import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-02-24.acacia" })
  : null;

export const PLANS = {
  growth: {
    name: "Growth",
    price: 19900,
    priceId: process.env.STRIPE_GROWTH_PRICE_ID,
    accounts: 500,
    features: [
      "Up to 500 customers",
      "Daily churn predictions",
      "AI diagnosis & outreach",
      "Stripe + Segment sync",
      "Email alerts",
    ],
  },
  scale: {
    name: "Scale",
    price: 59900,
    priceId: process.env.STRIPE_SCALE_PRICE_ID,
    accounts: 2000,
    features: [
      "Up to 2,000 customers",
      "Real-time risk scoring",
      "Slack + HubSpot sync",
      "Custom behavioral signals",
      "Priority support",
    ],
  },
  enterprise: {
    name: "Enterprise",
    price: 0,
    priceId: null as string | null,
    accounts: -1 as number,
    features: [
      "Unlimited customers",
      "SSO & SAML",
      "Dedicated CSM",
      "Custom ML models",
      "SLA guarantee",
    ],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
