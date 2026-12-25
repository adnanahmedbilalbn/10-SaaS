export type SubscriptionTier = "growth" | "scale" | "enterprise" | null;
export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled" | "incomplete" | null;
export type RiskLevel = "critical" | "high" | "medium" | "low" | "safe";

export interface SessionUser {
  id: string;
  email: string;
  full_name: string;
  company: string;
  email_verified: boolean;
  subscription_tier: SubscriptionTier;
  subscription_status: SubscriptionStatus;
  subscription_expires_at: string | null;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  is_demo: boolean;
  created_at: string;
}

export interface ApiKeys {
  stripe_secret?: string;
  segment_write_key?: string;
  intercom_token?: string;
  slack_webhook?: string;
  hubspot_token?: string;
  anthropic_key?: string;
}

export interface Account {
  id: string;
  user_id: string;
  company: string;
  mrr: number;
  plan: string;
  health_score: number;
  risk_level: RiskLevel;
  risk_score: number;
  days_since_login: number;
  open_tickets: number;
  trend: "up" | "down" | "stable";
  contract_end_date: string;
  active_users: number;
  total_users: number;
  last_login: string;
  features_used: string[];
  diagnosis?: string[];
  recommended_action?: string;
}

export interface ActivityEvent {
  id: string;
  account_id: string;
  type: "login" | "feature" | "support" | "email" | "payment" | "alert";
  title: string;
  description: string;
  timestamp: string;
}

export interface AlertConfig {
  new_high_risk: boolean;
  risk_change_threshold: number;
  inactive_login_days: number;
  renewal_risk_threshold: number;
  slack_enabled: boolean;
  email_enabled: boolean;
}

export interface ForecastData {
  current_mrr: number;
  predicted_30: number;
  predicted_60: number;
  predicted_90: number;
  at_risk_mrr: number;
  saved_scenario_mrr: number;
  cohorts: { segment: string; churn_rate: number; count: number }[];
  waterfall: { month: string; mrr: number; at_risk: number }[];
}
