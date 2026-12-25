import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  MOCK_CHART_DATA,
  MOCK_CLUSTERS,
  MOCK_REVIEWS,
  MOCK_ROADMAP,
  MOCK_SOURCES,
  MOCK_TOPIC_CLOUD,
  MOCK_VERSIONS,
} from "@/lib/mock-data";
import { buildChartDataFromReviews, buildTopicCloudFromClusters } from "@/lib/review-analytics";
import type {
  ApiKeys,
  ChartDataPoint,
  ConnectedSource,
  DashboardMetrics,
  Review,
  ReviewSource,
  RoadmapData,
  SessionUser,
  TopicCloudItem,
  TopicCluster,
  VersionRelease,
} from "@/types";

type ProfileRow = {
  id: string;
  email: string;
  full_name: string;
  company: string;
  app_name: string;
  is_demo: boolean;
  subscription_tier: SessionUser["subscription_tier"];
  subscription_status: SessionUser["subscription_status"];
  subscription_expires_at: string | null;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  created_at: string;
};

function rowToReview(row: Record<string, unknown>): Review {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    source: row.source as Review["source"],
    rating: row.rating as number,
    title: row.title as string,
    text: row.text as string,
    author: row.author as string,
    date: row.date as string,
    sentiment: row.sentiment as Review["sentiment"],
    sentiment_score: row.sentiment_score as number,
    topics: (row.topics as string[]) || [],
    status: row.status as Review["status"],
    response: (row.response as string) || undefined,
    version: (row.version as string) || undefined,
  };
}

function rowToCluster(row: Record<string, unknown>): TopicCluster {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    name: row.name as string,
    review_count: row.review_count as number,
    avg_sentiment: Number(row.avg_sentiment),
    trend: row.trend as TopicCluster["trend"],
    trend_percent: row.trend_percent as number,
    sample_quote: row.sample_quote as string,
    sentiment_breakdown: row.sentiment_breakdown as TopicCluster["sentiment_breakdown"],
    version_correlation: (row.version_correlation as string) || undefined,
    reviews: (row.review_ids as string[]) || [],
  };
}

function rowToSource(row: Record<string, unknown>): ConnectedSource {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    source: row.source as ReviewSource,
    name: row.name as string,
    connected: row.connected as boolean,
    review_count: row.review_count as number,
    last_sync: (row.last_sync as string) || null,
    status: row.status as ConnectedSource["status"],
  };
}

async function getReviewsCount(userId: string): Promise<number> {
  const admin = createAdminClient();
  const { count } = await admin
    .from("reviews")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);
  return count ?? 0;
}

export function profileToSessionUser(
  profile: ProfileRow,
  authUser?: User | null,
  reviewsCount?: number
): SessionUser {
  return {
    id: profile.id,
    email: profile.email,
    full_name: profile.full_name,
    company: profile.company,
    app_name: profile.app_name,
    email_verified: profile.is_demo || Boolean(authUser?.email_confirmed_at),
    subscription_tier: profile.subscription_tier,
    subscription_status: profile.subscription_status,
    subscription_expires_at: profile.subscription_expires_at,
    trial_ends_at: profile.trial_ends_at,
    stripe_customer_id: profile.stripe_customer_id,
    is_demo: profile.is_demo,
    created_at: profile.created_at,
    reviews_count: reviewsCount ?? 0,
  };
}

export async function getProfileById(userId: string): Promise<ProfileRow | null> {
  const admin = createAdminClient();
  const { data, error } = await admin.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error || !data) return null;
  return data as ProfileRow;
}

export async function getProfileByStripeCustomer(customerId: string): Promise<ProfileRow | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("profiles")
    .select("*")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  if (error || !data) return null;
  return data as ProfileRow;
}

export async function getSessionUserFromAuth(): Promise<SessionUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const profile = await getProfileById(user.id);
  if (!profile) return null;

  const reviewsCount = await getReviewsCount(user.id);
  return profileToSessionUser(profile, user, reviewsCount);
}

export async function updateProfile(
  userId: string,
  updates: Partial<ProfileRow>
): Promise<SessionUser | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("profiles")
    .update(updates)
    .eq("id", userId)
    .select("*")
    .single();
  if (error || !data) return null;

  const reviewsCount = await getReviewsCount(userId);
  return profileToSessionUser(data as ProfileRow, null, reviewsCount);
}

export async function seedDataForUser(userId: string): Promise<void> {
  const admin = createAdminClient();

  const { count: reviewCount } = await admin
    .from("reviews")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  if (reviewCount && reviewCount > 0) return;

  const suffix = userId.slice(0, 8);

  const reviews = MOCK_REVIEWS.map((r) => ({
    id: `${r.id}-${suffix}`,
    user_id: userId,
    source: r.source,
    rating: r.rating,
    title: r.title,
    text: r.text,
    author: r.author,
    date: r.date,
    sentiment: r.sentiment,
    sentiment_score: r.sentiment_score,
    topics: r.topics,
    status: r.status,
    response: r.response || null,
    version: r.version || null,
  }));

  const clusters = MOCK_CLUSTERS.map((c) => ({
    id: `${c.id}-${suffix}`,
    user_id: userId,
    name: c.name,
    review_count: c.review_count,
    avg_sentiment: c.avg_sentiment,
    trend: c.trend,
    trend_percent: c.trend_percent,
    sample_quote: c.sample_quote,
    sentiment_breakdown: c.sentiment_breakdown,
    version_correlation: c.version_correlation || null,
    review_ids: c.reviews.map((rid) => `${rid}-${suffix}`),
  }));

  const sources = MOCK_SOURCES.map((s) => ({
    id: `${s.id}-${suffix}`,
    user_id: userId,
    source: s.source,
    name: s.name,
    connected: s.connected,
    review_count: s.review_count,
    last_sync: s.last_sync,
    status: s.status,
  }));

  await admin.from("reviews").insert(reviews);
  await admin.from("topic_clusters").insert(clusters);
  await admin.from("connected_sources").insert(sources);
  await admin
    .from("user_roadmaps")
    .upsert({
      user_id: userId,
      roadmap: MOCK_ROADMAP,
      updated_at: new Date().toISOString(),
    });

  await admin
    .from("profiles")
    .update({ app_name: "FlowApp", company: "FlowApp Inc" })
    .eq("id", userId);
}

export async function ensureDemoUser(): Promise<{ email: string; password: string }> {
  const email = process.env.DEMO_USER_EMAIL || "demo@reviewiq.ai";
  const password = process.env.DEMO_USER_PASSWORD || "DemoReviewIQ2026!";
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (!existing) {
    const { data: created, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: "Sarah Mitchell",
        company: "FlowApp Inc",
        app_name: "FlowApp",
      },
    });
    if (error) throw error;
    if (!created.user) throw new Error("Failed to create demo user");

    await admin
      .from("profiles")
      .update({
        full_name: "Sarah Mitchell",
        company: "FlowApp Inc",
        app_name: "FlowApp",
        is_demo: true,
        subscription_tier: "team",
        subscription_status: "active",
        trial_ends_at: null,
      })
      .eq("id", created.user.id);

    await seedDataForUser(created.user.id);
  } else {
    await admin
      .from("profiles")
      .update({
        is_demo: true,
        subscription_tier: "team",
        subscription_status: "active",
        app_name: "FlowApp",
      })
      .eq("id", existing.id);
    await seedDataForUser(existing.id);
  }

  return { email, password };
}

export async function getUserReviews(userId: string): Promise<Review[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("reviews")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => rowToReview(row));
}

export async function getReview(userId: string, reviewId: string): Promise<Review | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("reviews")
    .select("*")
    .eq("user_id", userId)
    .eq("id", reviewId)
    .maybeSingle();
  if (error || !data) return null;
  return rowToReview(data);
}

export async function updateReview(
  userId: string,
  reviewId: string,
  updates: Partial<Review>
): Promise<Review | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("reviews")
    .update({
      status: updates.status,
      response: updates.response,
    })
    .eq("user_id", userId)
    .eq("id", reviewId)
    .select("*")
    .single();
  if (error || !data) return null;
  return rowToReview(data);
}

export async function getUserClusters(userId: string): Promise<TopicCluster[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("topic_clusters")
    .select("*")
    .eq("user_id", userId)
    .order("review_count", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => rowToCluster(row));
}

export async function getCluster(userId: string, clusterId: string): Promise<TopicCluster | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("topic_clusters")
    .select("*")
    .eq("user_id", userId)
    .eq("id", clusterId)
    .maybeSingle();
  if (error || !data) return null;
  return rowToCluster(data);
}

export async function getUserSources(userId: string): Promise<ConnectedSource[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("connected_sources")
    .select("*")
    .eq("user_id", userId);
  if (error || !data) return [];
  return data.map((row) => rowToSource(row));
}

export async function connectSource(
  userId: string,
  source: ConnectedSource
): Promise<ConnectedSource> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("connected_sources")
    .upsert({
      id: source.id,
      user_id: userId,
      source: source.source,
      name: source.name,
      connected: source.connected,
      review_count: source.review_count,
      last_sync: source.last_sync,
      status: source.status,
    })
    .select("*")
    .single();
  if (error || !data) throw error || new Error("Failed to connect source");
  return rowToSource(data);
}

export async function getDashboardMetrics(userId: string): Promise<DashboardMetrics> {
  const reviews = await getUserReviews(userId);
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const thisMonth = reviews.filter((r) => new Date(r.date) >= monthStart);
  const lastMonth = reviews.filter((r) => {
    const d = new Date(r.date);
    return d >= lastMonthStart && d < monthStart;
  });

  const avgRating = thisMonth.length
    ? thisMonth.reduce((a, r) => a + r.rating, 0) / thisMonth.length
    : 0;
  const lastAvgRating = lastMonth.length
    ? lastMonth.reduce((a, r) => a + r.rating, 0) / lastMonth.length
    : avgRating;

  const sentimentScore = thisMonth.length
    ? Math.round(thisMonth.reduce((a, r) => a + r.sentiment_score, 0) / thisMonth.length)
    : 0;

  const openIssues = reviews.filter(
    (r) => r.status === "new" || r.status === "ticket_created"
  ).length;
  const responded = reviews.filter((r) => r.status === "responded").length;
  const responseRate = reviews.length ? Math.round((responded / reviews.length) * 100) : 0;

  return {
    totalReviewsThisMonth: thisMonth.length,
    avgRating: Math.round(avgRating * 10) / 10,
    ratingChange: Math.round((avgRating - lastAvgRating) * 10) / 10,
    sentimentScore,
    openIssues,
    responseRate,
  };
}

export async function getChartData(userId: string): Promise<ChartDataPoint[]> {
  const profile = await getProfileById(userId);
  if (profile?.is_demo) return MOCK_CHART_DATA;
  const reviews = await getUserReviews(userId);
  if (reviews.length === 0) return [];
  return buildChartDataFromReviews(reviews);
}

export async function getTopicCloud(userId: string): Promise<TopicCloudItem[]> {
  const profile = await getProfileById(userId);
  if (profile?.is_demo) return MOCK_TOPIC_CLOUD;
  const clusters = await getUserClusters(userId);
  if (clusters.length === 0) return [];
  return buildTopicCloudFromClusters(clusters);
}

export async function getVersionReleases(userId: string): Promise<VersionRelease[]> {
  const profile = await getProfileById(userId);
  if (profile?.is_demo) return MOCK_VERSIONS;
  return [];
}

export async function getRoadmap(userId: string): Promise<RoadmapData> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_roadmaps")
    .select("roadmap")
    .eq("user_id", userId)
    .maybeSingle();

  const roadmap = data?.roadmap as RoadmapData | undefined;
  if (!roadmap || roadmap.top_features.length === 0) return MOCK_ROADMAP;
  return roadmap;
}

export async function getUnrespondedReviews(userId: string): Promise<Review[]> {
  return (await getUserReviews(userId))
    .filter((r) => r.status === "new")
    .sort(
      (a, b) =>
        a.rating - b.rating || new Date(a.date).getTime() - new Date(b.date).getTime()
    );
}

export function generateMockResponse(review: Review, appName: string): string {
  if (review.rating <= 2) {
    return `Hi ${review.author.split("_")[0]}, thank you for your honest feedback about ${review.topics[0] || "this issue"}. We understand how frustrating this is, especially after the recent update. Our team is actively working on a fix and we expect to release an update within the next few days. Please reach out to support if you need immediate assistance. — The ${appName} Team`;
  }
  if (review.rating <= 3) {
    return `Thank you for sharing your experience with ${appName}. We appreciate your suggestion about ${review.topics[0] || "improvements"} and have added it to our product roadmap. We're committed to making ${appName} better for users like you. — The ${appName} Team`;
  }
  return `Thank you so much for the wonderful review! We're thrilled that you love ${review.topics[0] || "the app"}. Your feedback motivates our team to keep improving. — The ${appName} Team`;
}

export async function getUserApiKeys(userId: string): Promise<ApiKeys> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_api_keys")
    .select("keys")
    .eq("user_id", userId)
    .maybeSingle();
  return (data?.keys as ApiKeys) || {};
}

export async function updateUserApiKeys(userId: string, keys: ApiKeys): Promise<ApiKeys> {
  const existing = await getUserApiKeys(userId);
  const merged = { ...existing, ...keys };
  const admin = createAdminClient();
  await admin
    .from("user_api_keys")
    .upsert({ user_id: userId, keys: merged, updated_at: new Date().toISOString() });
  return merged;
}

export async function getEffectiveApiKey(
  userId: string,
  keyName: keyof ApiKeys
): Promise<string | null> {
  const keys = await getUserApiKeys(userId);
  if (keys[keyName]) return keys[keyName] || null;

  const envMap: Record<string, string | undefined> = {
    anthropic_key: process.env.ANTHROPIC_API_KEY,
    app_store_key: process.env.APP_STORE_CONNECT_KEY,
    google_play_key: process.env.GOOGLE_PLAY_KEY,
    trustpilot_key: process.env.TRUSTPILOT_KEY,
    linear_key: process.env.LINEAR_API_KEY,
    slack_webhook_url: process.env.SLACK_WEBHOOK_URL,
    resend_api_key: process.env.RESEND_API_KEY,
  };
  return envMap[keyName] || null;
}
