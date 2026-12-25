export type SubscriptionTier = "founder" | "accelerator" | "vc_partner" | null;
export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled" | "incomplete" | null;
export type OutreachStatus = "not_contacted" | "emailed" | "responded" | "meeting" | "pass" | "active";
export type FundingStage = "pre-seed" | "seed" | "series-a";
export type InvestorType = "vc" | "angel" | "corporate" | "family_office";
export type Geography = "us" | "eu" | "mena" | "global";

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
  intake_complete: boolean;
}

export interface ApiKeys {
  anthropic_key?: string;
  perplexity_key?: string;
  crunchbase_key?: string;
  google_slides_key?: string;
  hunter_key?: string;
  resend_api_key?: string;
  stripe_secret?: string;
}

export interface IntakeAnswers {
  company_name: string;
  one_liner: string;
  problem: string;
  solution: string;
  market_size: string;
  business_model: string;
  traction: string;
  funding_round: string;
  team: string;
  competitive_landscape: string;
  unfair_advantage: string;
  previous_funding: string;
  target_investor_type: InvestorType;
  geography: Geography;
  stage: FundingStage;
  existing_conversations: string;
}

export interface NarrativeSection {
  id: string;
  title: string;
  content: string;
}

export interface InvestorMatch {
  id: string;
  name: string;
  fund: string;
  stage_focus: string;
  match_score: number;
  match_reasons: string[];
  recent_investments: string[];
  public_statements: string[];
  sector: string;
  geography: string;
  check_size: string;
  fund_size: string;
  outreach_status: OutreachStatus;
  email?: string;
  generated_email?: string;
  follow_up_day7?: string;
  follow_up_day14?: string;
}

export interface DeckSlide {
  id: string;
  number: number;
  title: string;
  key_message: string;
  bullets: string[];
  data_points: string[];
}

export interface QAItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  investor_specific?: boolean;
  investor_name?: string;
}

export interface CompanyProfile {
  intake: IntakeAnswers | null;
  narrative: NarrativeSection[];
  investors: InvestorMatch[];
  deck: DeckSlide[];
  qa: QAItem[];
  intake_complete: boolean;
}
