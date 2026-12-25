import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-02-24.acacia" })
  : null;

export const PLANS = {
  solo: {
    name: "Solo",
    price: 4900,
    priceId: process.env.STRIPE_SOLO_PRICE_ID,
    reviews: 2000,
    features: [
      "Up to 2,000 reviews/month",
      "App Store & Google Play sync",
      "AI semantic clustering",
      "Trend detection & alerts",
      "AI response generation",
      "Weekly digest email",
    ],
  },
  team: {
    name: "Team",
    price: 14900,
    priceId: process.env.STRIPE_TEAM_PRICE_ID,
    reviews: 10000,
    popular: true,
    features: [
      "Up to 10,000 reviews/month",
      "All review sources (G2, Capterra, etc.)",
      "Version correlation analysis",
      "Linear/Jira ticket creation",
      "Bulk response generation",
      "Slack notifications",
      "Priority AI analysis",
    ],
  },
  scale: {
    name: "Scale",
    price: 39900,
    priceId: process.env.STRIPE_SCALE_PRICE_ID,
    reviews: -1,
    features: [
      "Unlimited reviews",
      "Multi-app portfolio dashboard",
      "Custom integrations",
      "Roadmap export (Notion, Confluence)",
      "Dedicated account manager",
      "SLA & priority support",
      "API access",
    ],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
