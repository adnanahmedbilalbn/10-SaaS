import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-02-24.acacia" })
  : null;

export const PLANS = {
  founder: {
    name: "Founder",
    price: 7900,
    priceId: process.env.STRIPE_FOUNDER_PRICE_ID,
    seats: 1,
    features: [
      "Full 15-question intake",
      "AI investor narrative",
      "50 matched investors",
      "Personalized cold emails",
      "Pitch deck outline",
      "Q&A prep mode",
    ],
  },
  accelerator: {
    name: "Accelerator",
    price: 49900,
    priceId: process.env.STRIPE_ACCELERATOR_PRICE_ID,
    seats: 20,
    popular: true,
    features: [
      "Everything in Founder",
      "20 founder seats",
      "Batch investor matching",
      "White-label outreach",
      "Portfolio dashboard",
      "Priority support",
    ],
  },
  vc_partner: {
    name: "VC Partner",
    price: 29900,
    priceId: process.env.STRIPE_VC_PARTNER_PRICE_ID,
    seats: 10,
    features: [
      "Portfolio fundraising OS",
      "10 portfolio company seats",
      "Investor matching for each",
      "Series A prep tools",
      "Custom branding",
      "Dedicated support",
    ],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
