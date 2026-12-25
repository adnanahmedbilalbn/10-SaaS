import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-02-24.acacia" })
  : null;

export const PLANS = {
  solo: {
    name: "Solo",
    price: 2900,
    priceId: process.env.STRIPE_SOLO_PRICE_ID,
    documents: 10,
    seats: 1,
    features: [
      "10 documents per month",
      "40+ document templates",
      "Jurisdiction-aware drafting",
      "DocuSign e-signatures",
      "Document vault",
    ],
  },
  professional: {
    name: "Professional",
    price: 7900,
    priceId: process.env.STRIPE_PROFESSIONAL_PRICE_ID,
    documents: -1,
    seats: 1,
    popular: true,
    features: [
      "Unlimited documents",
      "Case law cross-reference",
      "Clause library (200+)",
      "Priority AI generation",
      "Email delivery via Resend",
    ],
  },
  firm: {
    name: "Firm",
    price: 29900,
    priceId: process.env.STRIPE_FIRM_PRICE_ID,
    documents: -1,
    seats: 5,
    features: [
      "5 attorney seats",
      "Unlimited documents",
      "Team document vault",
      "Custom clause library",
      "Zapier workflow automation",
      "Dedicated support",
    ],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
