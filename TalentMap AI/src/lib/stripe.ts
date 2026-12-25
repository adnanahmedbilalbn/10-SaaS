import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-02-24.acacia" })
  : null;

export const PLANS = {
  recruiter: {
    name: "Recruiter",
    price: 19900,
    priceId: process.env.STRIPE_RECRUITER_PRICE_ID,
    searches: 3,
    features: [
      "3 active searches",
      "GitHub + LinkedIn sourcing",
      "AI match scoring",
      "Personalized outreach generation",
      "Pipeline tracking",
      "Email analytics",
    ],
  },
  team: {
    name: "Team",
    price: 59900,
    priceId: process.env.STRIPE_TEAM_PRICE_ID,
    searches: -1,
    popular: true,
    features: [
      "Unlimited active searches",
      "All data sources (GitHub, LinkedIn, Academic)",
      "Team collaboration",
      "Advanced analytics",
      "Bulk outreach sequences",
      "API access",
      "Priority support",
    ],
  },
  enterprise: {
    name: "Enterprise",
    price: 0,
    priceId: null,
    searches: -1,
    features: [
      "Custom search volume",
      "Executive search workflows",
      "Competitive talent mapping",
      "Dedicated account manager",
      "SSO & compliance",
      "Custom integrations",
      "SLA guarantee",
    ],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
