export type SubscriptionTier = "recruiter" | "team" | "enterprise" | null;
export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled" | "incomplete" | null;
export type CandidateSource = "github" | "linkedin" | "academic";
export type CandidateStatus =
  | "sourced"
  | "reviewed"
  | "emailed"
  | "replied"
  | "interview"
  | "offer"
  | "closed"
  | "declined"
  | "skipped";
export type SeniorityLevel = "junior" | "mid" | "senior" | "staff" | "principal" | "executive";
export type CompanyType = "startup" | "enterprise" | "agency" | "research";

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
  searches_count: number;
}

export interface ApiKeys {
  anthropic_key?: string;
  proxycurl_key?: string;
  github_token?: string;
  hunter_io_key?: string;
  perplexity_key?: string;
  resend_api_key?: string;
  clearbit_key?: string;
  crunchbase_key?: string;
}

export interface SearchProfile {
  id: string;
  user_id: string;
  title: string;
  seniority: SeniorityLevel;
  skills_required: string[];
  skills_nice: string[];
  years_min: number;
  years_max: number;
  company_types: CompanyType[];
  industries: string[];
  target_companies: string[];
  academic_required: boolean;
  source_github: boolean;
  source_linkedin: boolean;
  source_academic: boolean;
  status: "draft" | "sourcing" | "active" | "completed";
  created_at: string;
  candidate_count: number;
}

export interface Candidate {
  id: string;
  user_id: string;
  search_id: string;
  name: string;
  photo_url?: string;
  current_role: string;
  company: string;
  location: string;
  match_score: number;
  match_explanation: string;
  source: CandidateSource;
  signal_bullets: string[];
  email?: string;
  linkedin_url?: string;
  github_url?: string;
  status: CandidateStatus;
  skills: string[];
  created_at: string;
  github_data?: GitHubProfile;
  linkedin_data?: LinkedInProfile;
  research_data?: ResearchProfile;
  ai_assessment?: AIAssessment;
  outreach_email?: string;
  outreach_sent_at?: string;
}

export interface GitHubProfile {
  username: string;
  languages: { name: string; commits: number }[];
  top_repos: { name: string; stars: number; description: string }[];
  contribution_activity: { month: string; commits: number }[];
  code_quality: { pr_descriptions: string; documentation: string; test_coverage: string };
  collaboration: { oss_contributions: number; issue_responsiveness: string };
  claude_analysis: string;
}

export interface LinkedInProfile {
  career: { role: string; company: string; duration: string }[];
  education: { school: string; degree: string; year: string }[];
  skills: string[];
  mutual_connections?: number;
}

export interface ResearchProfile {
  publications: { title: string; journal: string; year: number; citations: number }[];
  total_citations: number;
  research_areas: string[];
  affiliations: string[];
}

export interface AIAssessment {
  fit_summary: string;
  strengths: string[];
  gaps: string[];
  conversation_topics: string[];
}

export interface OutreachEvent {
  id: string;
  user_id: string;
  candidate_id: string;
  search_id: string;
  subject: string;
  body: string;
  sent_at: string;
  opened: boolean;
  replied: boolean;
  reply_at?: string;
  personalization_type: string;
}

export interface AnalyticsData {
  emails_sent: number;
  emails_opened: number;
  emails_replied: number;
  reply_rate: number;
  source_effectiveness: { source: CandidateSource; count: number; reply_rate: number }[];
  best_patterns: { pattern: string; reply_rate: number }[];
  best_send_times: { day: string; hour: number; reply_rate: number }[];
  weekly_trend: { date: string; sent: number; replied: number }[];
}

export interface DashboardMetrics {
  activeSearches: number;
  totalCandidates: number;
  replyRate: number;
  pendingOutreach: number;
}

export interface PipelineColumn {
  id: CandidateStatus;
  title: string;
  candidates: Candidate[];
}
