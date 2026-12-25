export type VoiceProfile = {
  vocabulary_complexity: "simple" | "moderate" | "complex";
  sentence_length: "short punchy" | "medium flowing" | "long analytical";
  formality_level: "casual" | "professional" | "authoritative";
  rhetorical_devices: string[];
  opinion_strength: "bold" | "measured" | "diplomatic";
  emotional_range: "passionate" | "neutral" | "empathetic";
  signature_phrases: string[];
  expertise_topics: string[];
  summary?: string;
};

export type SubscriptionTier = "starter" | "pro" | "agency" | null;
export type SubscriptionStatus = "trialing" | "active" | "past_due" | "canceled" | "expired" | "none";

export type UserIntegrations = {
  anthropic_api_key?: string;
  linkedin_access_token?: string;
  linkedin_client_id?: string;
  linkedin_client_secret?: string;
  twitter_bearer_token?: string;
  twitter_api_key?: string;
  twitter_api_secret?: string;
};

export type SessionUser = {
  id: string;
  email: string;
  full_name: string;
  industry: string;
  target_audience: string;
  content_goals: string;
  voice_profile: VoiceProfile | null;
  onboarding_complete: boolean;
  subscription_tier: SubscriptionTier;
  subscription_status: SubscriptionStatus;
  subscription_expires_at: string | null;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  is_demo: boolean;
  email_verified?: boolean;
  created_at: string;
};

export type UserProfile = SessionUser;

export type PostStatus = "draft" | "approved" | "published" | "scheduled";
export type Platform = "linkedin" | "twitter";

export type Post = {
  id: string;
  user_id: string;
  title: string;
  content: string;
  platform: Platform;
  status: PostStatus;
  topic: string;
  voice_score: number | null;
  scheduled_at: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PostAnalytics = {
  id: string;
  post_id: string;
  impressions: number;
  likes: number;
  comments: number;
  profile_clicks: number;
  engagement_rate: number;
  fetched_at: string;
};

export type OnboardingStep1 = {
  full_name: string;
  industry: string;
  target_audience: string;
  content_goals: string;
};

export type VoiceInterviewAnswers = {
  belief: string;
  failure: string;
  advice: string;
  annoyance: string;
  success: string;
};

export type ToneAdjustment = "authoritative" | "conversational" | "emotional";
