import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-02-24.acacia" })
  : null;

export const PLANS = {
  classroom: {
    name: "Classroom",
    price: 4900,
    priceId: process.env.STRIPE_CLASSROOM_PRICE_ID,
    features: ["1 class", "Up to 30 students", "AI tutor", "Placement tests", "Weekly reports"],
  },
  school: {
    name: "School",
    price: 19900,
    priceId: process.env.STRIPE_SCHOOL_PRICE_ID,
    popular: true,
    features: ["Unlimited classes", "Up to 500 students", "Analytics dashboard", "Parent reports", "Priority support"],
  },
  district: {
    name: "District",
    price: 0,
    priceId: null,
    features: ["District-wide deployment", "SSO", "Custom curriculum", "Dedicated support"],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
