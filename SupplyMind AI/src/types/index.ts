export type SubscriptionTier = "starter" | "growth" | "enterprise" | null;
export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled" | "incomplete" | null;
export type RiskLevel = "high" | "medium" | "low";
export type RiskType = "geopolitical" | "weather" | "financial" | "logistics" | "port";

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
  suppliers_count: number;
}

export interface ApiKeys {
  anthropic_key?: string;
  perplexity_key?: string;
  newsapi_key?: string;
  flexport_key?: string;
  marine_traffic_key?: string;
  slack_webhook_url?: string;
  resend_api_key?: string;
  stripe_secret?: string;
}

export interface Supplier {
  id: string;
  user_id: string;
  name: string;
  country: string;
  city: string;
  category: string;
  spend_percent: number;
  lead_time_weeks: number;
  has_alternative: boolean;
  criticality: 1 | 2 | 3 | 4 | 5;
  risk_score: number;
  risk_level: RiskLevel;
  lat: number;
  lng: number;
  status: "monitoring" | "paused";
  created_at: string;
  updated_at: string;
}

export interface RiskEvent {
  id: string;
  user_id: string;
  supplier_id: string;
  supplier_name: string;
  type: RiskType;
  severity: RiskLevel;
  title: string;
  description: string;
  timestamp: string;
}

export interface RiskSignal {
  category: string;
  items: { title: string; detail: string; severity: RiskLevel; date?: string }[];
}

export interface AIAnalysis {
  overall: RiskLevel;
  reasoning: string;
  critical_factor: string;
  disruption_30d: string;
  disruption_60d: string;
  disruption_90d: string;
  mitigations: string[];
  alternative_criteria: string;
}

export interface AlternativeSupplier {
  name: string;
  country: string;
  lead_time_weeks: number;
  capabilities: string[];
  relevance: string;
  certifications: string[];
}

export interface AlertConfig {
  risk_score_increase: number;
  news_events: boolean;
  weather_radius_km: number;
  port_congestion: boolean;
  notify_email: boolean;
  notify_slack: boolean;
}

export interface BriefingData {
  date: string;
  executive_summary: string;
  critical_alerts: RiskEvent[];
  changed_risk_levels: { supplier_name: string; from: RiskLevel; to: RiskLevel }[];
  action_items: string[];
  all_clear: string[];
}
