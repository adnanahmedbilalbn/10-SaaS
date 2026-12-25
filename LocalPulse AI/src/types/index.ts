export type ReviewPlatform = "google" | "yelp";

export type ReviewStatus = "new" | "responded" | "draft";

export interface SessionUser {
  id: string;
  email: string;
  full_name: string;
  business_name: string;
  business_type: string;
  city: string;
  owner_first_name: string;
  is_demo: boolean;
  subscription_tier: "solo" | "multi" | "chain" | null;
  subscription_status?: "active" | "trialing" | "past_due" | "canceled" | null;
  subscription_expires_at?: string | null;
  trial_ends_at?: string | null;
  stripe_customer_id?: string | null;
  email_verified?: boolean;
  setup_complete: boolean;
}

export interface BusinessContext {
  cuisine_or_service: string;
  price_point: "$" | "$$" | "$$$" | "$$$$";
  unique_selling_points: string[];
  target_customer: string;
  slowest_days_times: string;
}

export interface Review {
  id: string;
  platform: ReviewPlatform;
  rating: number;
  text: string;
  author: string;
  date: string;
  status: ReviewStatus;
  response?: string;
  is_negative?: boolean;
}

export interface PriorityAction {
  id: string;
  priority: number;
  title: string;
  description: string;
  urgent?: boolean;
  action_label?: string;
}

export interface WeekMetric {
  label: string;
  value: string | number;
  change?: string;
  positive?: boolean;
}

export interface WeatherData {
  condition: string;
  temp: number;
  icon: "rain" | "sun" | "cloud" | "snow";
  suggestion: string;
  campaign_ready: boolean;
}

export interface ContentSlot {
  id: string;
  day: string;
  date: string;
  status: "posted" | "recommended" | "empty";
  title?: string;
  caption?: string;
  hashtags?: string[];
  best_time?: string;
  image_prompt?: string;
  platform?: string;
}

export interface RankingTerm {
  term: string;
  current_rank: number;
  previous_rank: number;
  trend: "up" | "down" | "stable";
}

export interface Competitor {
  id: string;
  name: string;
  distance: string;
  avg_rating: number;
  your_rating: number;
  recent_activity: string;
  alert?: string;
}

export interface NeighborhoodInsight {
  type: "demographic" | "event";
  title: string;
  description: string;
  action?: string;
}

export interface WeatherTrigger {
  id: string;
  name: string;
  condition: string;
  action: string;
  enabled: boolean;
}

export interface SmsCampaign {
  id: string;
  name: string;
  message: string;
  sent: number;
  delivered: number;
  clicked: number;
  status: "draft" | "scheduled" | "sent";
}

export interface DashboardData {
  weather: WeatherData;
  priorities: PriorityAction[];
  week_metrics: WeekMetric[];
  greeting: string;
}
