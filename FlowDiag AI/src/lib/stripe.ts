import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-02-24.acacia" })
  : null;

export const PLANS = {
  starter: {
    name: "Starter",
    price: 3900,
    priceId: process.env.STRIPE_STARTER_PRICE_ID,
    projects: 10,
    features: [
      "10 projects/month",
      "Whisper transcription",
      "PRD generation",
      "Mermaid diagrams",
      "Markdown export",
    ],
  },
  team: {
    name: "Team",
    price: 11900,
    priceId: process.env.STRIPE_TEAM_PRICE_ID,
    projects: -1,
    features: [
      "Unlimited projects",
      "Team collaboration",
      "Jira + Notion export",
      "Priority processing",
      "Share links",
    ],
  },
  enterprise: {
    name: "Enterprise",
    price: 0,
    priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID,
    projects: -1,
    features: [
      "SSO & SAML",
      "Custom integrations",
      "Dedicated support",
      "SLA guarantee",
      "On-premise option",
    ],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
