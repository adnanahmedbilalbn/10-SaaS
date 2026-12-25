import type { SessionUser, Account, ActivityEvent } from "@/types";

export const MOCK_USER: SessionUser = {
  id: "demo-user-churnsight",
  email: "demo@churnsight.ai",
  full_name: "Alex Rivera",
  company: "ChurnSight Demo",
  email_verified: true,
  subscription_tier: "scale",
  subscription_status: "active",
  subscription_expires_at: null,
  trial_ends_at: null,
  stripe_customer_id: null,
  is_demo: true,
  created_at: new Date().toISOString(),
};

export const MOCK_ACCOUNTS: Account[] = [
  {
    id: "acc-001",
    user_id: MOCK_USER.id,
    company: "NovaTech Solutions",
    mrr: 4200,
    plan: "Scale",
    health_score: 28,
    risk_level: "critical",
    risk_score: 89,
    days_since_login: 34,
    open_tickets: 4,
    trend: "down",
    contract_end_date: "2026-08-15",
    active_users: 3,
    total_users: 12,
    last_login: "2026-05-17",
    features_used: ["Analytics", "API"],
    diagnosis: [
      "Feature usage dropped 78% in the last 21 days",
      "4 support tickets in 14 days — all related to API rate limits",
      "Active users went from 12 to 3 (75% drop in team adoption)",
      "Last executive-level login: 34 days ago",
      "Email engagement: last 3 newsletters had 0 opens",
    ],
    recommended_action: "Schedule a 30-min workflow review call. Offer API tier upgrade or dedicated support.",
  },
  {
    id: "acc-002",
    user_id: MOCK_USER.id,
    company: "BrightPath CRM",
    mrr: 890,
    plan: "Growth",
    health_score: 45,
    risk_level: "high",
    risk_score: 74,
    days_since_login: 12,
    open_tickets: 2,
    trend: "down",
    contract_end_date: "2026-09-01",
    active_users: 5,
    total_users: 8,
    last_login: "2026-06-08",
    features_used: ["Dashboard", "Reports"],
  },
  {
    id: "acc-003",
    user_id: MOCK_USER.id,
    company: "DataForge Inc",
    mrr: 12500,
    plan: "Enterprise",
    health_score: 72,
    risk_level: "medium",
    risk_score: 52,
    days_since_login: 3,
    open_tickets: 1,
    trend: "stable",
    contract_end_date: "2026-12-20",
    active_users: 45,
    total_users: 50,
    last_login: "2026-06-17",
    features_used: ["Analytics", "API", "SSO", "Reports"],
  },
  {
    id: "acc-004",
    user_id: MOCK_USER.id,
    company: "CloudSync Pro",
    mrr: 2100,
    plan: "Growth",
    health_score: 88,
    risk_level: "safe",
    risk_score: 18,
    days_since_login: 1,
    open_tickets: 0,
    trend: "up",
    contract_end_date: "2027-01-10",
    active_users: 15,
    total_users: 16,
    last_login: "2026-06-19",
    features_used: ["Analytics", "API", "Integrations"],
  },
  {
    id: "acc-005",
    user_id: MOCK_USER.id,
    company: "MetricFlow",
    mrr: 3400,
    plan: "Scale",
    health_score: 35,
    risk_level: "high",
    risk_score: 71,
    days_since_login: 21,
    open_tickets: 3,
    trend: "down",
    contract_end_date: "2026-07-30",
    active_users: 6,
    total_users: 20,
    last_login: "2026-05-30",
    features_used: ["Dashboard"],
  },
  {
    id: "acc-006",
    user_id: MOCK_USER.id,
    company: "PulseHQ",
    mrr: 650,
    plan: "Growth",
    health_score: 91,
    risk_level: "safe",
    risk_score: 12,
    days_since_login: 0,
    open_tickets: 0,
    trend: "up",
    contract_end_date: "2026-11-05",
    active_users: 8,
    total_users: 8,
    last_login: "2026-06-20",
    features_used: ["Analytics", "Reports", "API"],
  },
  {
    id: "acc-007",
    user_id: MOCK_USER.id,
    company: "Vertex Labs",
    mrr: 7800,
    plan: "Enterprise",
    health_score: 55,
    risk_level: "medium",
    risk_score: 58,
    days_since_login: 7,
    open_tickets: 2,
    trend: "stable",
    contract_end_date: "2026-10-12",
    active_users: 22,
    total_users: 30,
    last_login: "2026-06-13",
    features_used: ["SSO", "Analytics"],
  },
];

export const MOCK_ACTIVITIES: Record<string, ActivityEvent[]> = {
  "acc-001": [
    { id: "e1", account_id: "acc-001", type: "support", title: "Support ticket opened", description: "API rate limit errors on production", timestamp: "2026-06-18T10:00:00Z" },
    { id: "e2", account_id: "acc-001", type: "login", title: "Last login", description: "User: admin@novatech.io", timestamp: "2026-05-17T14:22:00Z" },
    { id: "e3", account_id: "acc-001", type: "feature", title: "Feature usage drop", description: "Analytics module unused for 21 days", timestamp: "2026-06-15T08:00:00Z" },
    { id: "e4", account_id: "acc-001", type: "email", title: "Newsletter unopened", description: "Product update email — 0 opens", timestamp: "2026-06-10T09:00:00Z" },
    { id: "e5", account_id: "acc-001", type: "payment", title: "Payment received", description: "$4,200 MRR renewal", timestamp: "2026-06-01T00:00:00Z" },
  ],
};

export function getRiskBorderColor(level: Account["risk_level"]): string {
  switch (level) {
    case "critical":
    case "high":
      return "#FF4500";
    case "medium":
      return "#CC3700";
    case "low":
      return "#9A6040";
    default:
      return "#FFB347";
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}
