export type SubscriptionTier = "solo" | "team" | "scale" | null;
export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled" | "incomplete" | null;
export type Sentiment = "positive" | "negative" | "neutral";
export type ReviewSource = "app_store" | "google_play" | "g2" | "capterra" | "trustpilot" | "amazon" | "csv";
export type ReviewStatus = "new" | "responded" | "ticket_created" | "archived";
export type TrendDirection = "up" | "down" | "stable";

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
  reviews_count: number;
  app_name: string;
}

export interface ApiKeys {
  anthropic_key?: string;
  app_store_key?: string;
  app_store_issuer_id?: string;
  app_store_key_id?: string;
  google_play_key?: string;
  trustpilot_key?: string;
  g2_key?: string;
  capterra_key?: string;
  amazon_key?: string;
  linear_key?: string;
  slack_webhook_url?: string;
  resend_api_key?: string;
}

export interface ConnectedSource {
  id: string;
  user_id: string;
  source: ReviewSource;
  name: string;
  connected: boolean;
  review_count: number;
  last_sync: string | null;
  status: "idle" | "syncing" | "error" | "connected";
}

export interface Review {
  id: string;
  user_id: string;
  source: ReviewSource;
  rating: number;
  title: string;
  text: string;
  author: string;
  date: string;
  sentiment: Sentiment;
  sentiment_score: number;
  topics: string[];
  status: ReviewStatus;
  response?: string;
  version?: string;
}

export interface TopicCluster {
  id: string;
  user_id: string;
  name: string;
  review_count: number;
  avg_sentiment: number;
  trend: TrendDirection;
  trend_percent: number;
  sample_quote: string;
  sentiment_breakdown: { positive: number; negative: number; neutral: number };
  version_correlation?: string;
  reviews: string[];
}

export interface VersionRelease {
  version: string;
  date: string;
  platform: string;
}

export interface DashboardMetrics {
  totalReviewsThisMonth: number;
  avgRating: number;
  ratingChange: number;
  sentimentScore: number;
  openIssues: number;
  responseRate: number;
}

export interface RoadmapItem {
  title: string;
  type: "feature" | "bug" | "praise" | "competitive";
  review_count: number;
  evidence: string[];
  version_correlation?: string;
  priority: "high" | "medium" | "low";
}

export interface RoadmapData {
  top_features: RoadmapItem[];
  top_bugs: RoadmapItem[];
  praise_items: RoadmapItem[];
  competitive_mentions: RoadmapItem[];
  generated_at: string;
}

export interface ChartDataPoint {
  date: string;
  rating: number;
  sentiment: number;
  review_count: number;
}

export interface TopicCloudItem {
  name: string;
  count: number;
  sentiment: Sentiment;
}
