import type {
  SessionUser,
  Review,
  TopicCluster,
  ConnectedSource,
  DashboardMetrics,
  RoadmapData,
  ChartDataPoint,
  TopicCloudItem,
  VersionRelease,
  ApiKeys,
} from "@/types";
import {
  MOCK_USER,
  MOCK_REVIEWS,
  MOCK_CLUSTERS,
  MOCK_SOURCES,
  MOCK_CHART_DATA,
  MOCK_TOPIC_CLOUD,
  MOCK_ROADMAP,
  MOCK_VERSIONS,
  MOCK_RESPONSES,
} from "@/lib/mock-data";
import { buildChartDataFromReviews, buildTopicCloudFromClusters } from "@/lib/review-analytics";

type StoredUser = SessionUser & {
  password_hash?: string;
  api_keys: ApiKeys;
  reviews: Review[];
  clusters: TopicCluster[];
  sources: ConnectedSource[];
  roadmap: RoadmapData;
};

declare const globalThis: {
  __riq_users?: Map<string, StoredUser>;
  __riq_emailIndex?: Map<string, string>;
} & typeof global;

const users: Map<string, StoredUser> =
  globalThis.__riq_users ?? (globalThis.__riq_users = new Map());
const emailIndex: Map<string, string> =
  globalThis.__riq_emailIndex ?? (globalThis.__riq_emailIndex = new Map());

function hashPassword(password: string): string {
  const crypto = require("crypto") as typeof import("crypto");
  return crypto.createHash("sha256").update(password + "riq-salt").digest("hex");
}

function stripSensitive(user: StoredUser): SessionUser {
  const { password_hash: _, api_keys: __, reviews, clusters: ___, sources: ____, roadmap: _____, ...session } = user;
  return { ...session, reviews_count: reviews.length };
}

export function createLocalUser(
  email: string,
  password: string,
  fullName: string,
  verified = false
): SessionUser {
  if (emailIndex.has(email.toLowerCase())) {
    throw new Error("Email already registered");
  }

  const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const trialEnds = new Date();
  trialEnds.setDate(trialEnds.getDate() + 14);

  const user: StoredUser = {
    id,
    email: email.toLowerCase(),
    full_name: fullName,
    company: "",
    app_name: "",
    email_verified: verified,
    subscription_tier: null,
    subscription_status: "trialing",
    subscription_expires_at: null,
    trial_ends_at: trialEnds.toISOString(),
    stripe_customer_id: null,
    is_demo: false,
    created_at: new Date().toISOString(),
    reviews_count: 0,
    password_hash: hashPassword(password),
    api_keys: {},
    reviews: [],
    clusters: [],
    sources: [],
    roadmap: { top_features: [], top_bugs: [], praise_items: [], competitive_mentions: [], generated_at: new Date().toISOString() },
  };

  users.set(id, user);
  emailIndex.set(email.toLowerCase(), id);
  return stripSensitive(user);
}

export function authenticateLocalUser(email: string, password: string): SessionUser | null {
  const id = emailIndex.get(email.toLowerCase());
  if (!id) return null;
  const user = users.get(id);
  if (!user || user.password_hash !== hashPassword(password)) return null;
  return stripSensitive(user);
}

export function getLocalUser(id: string): StoredUser | null {
  return users.get(id) || null;
}

export function getLocalUserByEmail(email: string): StoredUser | null {
  const id = emailIndex.get(email.toLowerCase());
  if (!id) return null;
  return users.get(id) || null;
}

export function updateLocalUser(id: string, updates: Partial<StoredUser>): SessionUser | null {
  const user = users.get(id);
  if (!user) return null;
  Object.assign(user, updates);
  users.set(id, user);
  return stripSensitive(user);
}

export function updateLocalPassword(email: string, newPassword: string): boolean {
  const user = getLocalUserByEmail(email);
  if (!user) return false;
  user.password_hash = hashPassword(newPassword);
  users.set(user.id, user);
  return true;
}

export function verifyLocalEmail(email: string): boolean {
  const user = getLocalUserByEmail(email);
  if (!user) return false;
  user.email_verified = true;
  users.set(user.id, user);
  return true;
}

export function getUserApiKeys(userId: string): ApiKeys {
  return users.get(userId)?.api_keys || {};
}

export function updateUserApiKeys(userId: string, keys: ApiKeys): ApiKeys {
  const user = users.get(userId);
  if (!user) return {};
  user.api_keys = { ...user.api_keys, ...keys };
  users.set(userId, user);
  return user.api_keys;
}

export function getEffectiveApiKey(userId: string, key: keyof ApiKeys): string | undefined {
  const userKeys = getUserApiKeys(userId);
  if (userKeys[key]) return userKeys[key];

  const envMap: Record<string, string | undefined> = {
    anthropic_key: process.env.ANTHROPIC_API_KEY,
    app_store_key: process.env.APP_STORE_CONNECT_KEY,
    google_play_key: process.env.GOOGLE_PLAY_KEY,
    trustpilot_key: process.env.TRUSTPILOT_KEY,
    linear_key: process.env.LINEAR_API_KEY,
    slack_webhook_url: process.env.SLACK_WEBHOOK_URL,
    resend_api_key: process.env.RESEND_API_KEY,
  };
  return envMap[key];
}

export function getUserReviews(userId: string): Review[] {
  return users.get(userId)?.reviews || [];
}

export function getReview(userId: string, reviewId: string): Review | null {
  const reviews = getUserReviews(userId);
  return reviews.find((r) => r.id === reviewId) || null;
}

export function updateReview(userId: string, reviewId: string, updates: Partial<Review>): Review | null {
  const user = users.get(userId);
  if (!user) return null;
  const idx = user.reviews.findIndex((r) => r.id === reviewId);
  if (idx < 0) return null;
  user.reviews[idx] = { ...user.reviews[idx], ...updates };
  users.set(userId, user);
  return user.reviews[idx];
}

export function getUserClusters(userId: string): TopicCluster[] {
  return users.get(userId)?.clusters || [];
}

export function getCluster(userId: string, clusterId: string): TopicCluster | null {
  const clusters = getUserClusters(userId);
  return clusters.find((c) => c.id === clusterId) || null;
}

export function getUserSources(userId: string): ConnectedSource[] {
  return users.get(userId)?.sources || [];
}

export function connectSource(userId: string, source: ConnectedSource): ConnectedSource {
  const user = users.get(userId);
  if (!user) throw new Error("User not found");
  const existing = user.sources.findIndex((s) => s.source === source.source);
  if (existing >= 0) {
    user.sources[existing] = source;
  } else {
    user.sources.push(source);
  }
  users.set(userId, user);
  return source;
}

export function getDashboardMetrics(userId: string): DashboardMetrics {
  const reviews = getUserReviews(userId);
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

  const openIssues = reviews.filter((r) => r.status === "new" || r.status === "ticket_created").length;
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

export function getChartData(userId: string): ChartDataPoint[] {
  const user = users.get(userId);
  if (user?.is_demo) return MOCK_CHART_DATA;
  if (!user || user.reviews.length === 0) return [];
  return buildChartDataFromReviews(user.reviews);
}

export function getTopicCloud(userId: string): TopicCloudItem[] {
  const user = users.get(userId);
  if (user?.is_demo) return MOCK_TOPIC_CLOUD;
  if (!user || user.clusters.length === 0) return [];
  return buildTopicCloudFromClusters(user.clusters);
}

export function getVersionReleases(userId: string): VersionRelease[] {
  const user = users.get(userId);
  if (user?.is_demo) return MOCK_VERSIONS;
  return [];
}

export function getRoadmap(userId: string): RoadmapData {
  const user = users.get(userId);
  if (!user || user.roadmap.top_features.length === 0) return MOCK_ROADMAP;
  return user.roadmap;
}

export function getUnrespondedReviews(userId: string): Review[] {
  return getUserReviews(userId)
    .filter((r) => r.status === "new")
    .sort((a, b) => a.rating - b.rating || new Date(a.date).getTime() - new Date(b.date).getTime());
}

export function generateMockResponse(review: Review, appName: string): string {
  const tone = review.rating <= 2 ? "apologetic" : review.rating <= 3 ? "professional" : "warm";
  if (review.rating <= 2) {
    return `Hi ${review.author.split("_")[0]}, thank you for your honest feedback about ${review.topics[0] || "this issue"}. We understand how frustrating this is, especially after the recent update. Our team is actively working on a fix and we expect to release an update within the next few days. Please reach out to support if you need immediate assistance. — The ${appName} Team`;
  }
  if (review.rating <= 3) {
    return `Thank you for sharing your experience with ${appName}. We appreciate your suggestion about ${review.topics[0] || "improvements"} and have added it to our product roadmap. We're committed to making ${appName} better for users like you. — The ${appName} Team`;
  }
  return `Thank you so much for the wonderful review! We're thrilled that you love ${review.topics[0] || "the app"}. Your feedback motivates our team to keep improving. — The ${appName} Team`;
}

export function createDemoUser(): SessionUser {
  const demo: StoredUser = {
    ...MOCK_USER,
    password_hash: undefined,
    api_keys: {},
    reviews: MOCK_REVIEWS.map((r) => ({ ...r, user_id: MOCK_USER.id })),
    clusters: MOCK_CLUSTERS.map((c) => ({ ...c, user_id: MOCK_USER.id })),
    sources: MOCK_SOURCES.map((s) => ({ ...s, user_id: MOCK_USER.id })),
    roadmap: MOCK_ROADMAP,
  };

  users.set(demo.id, demo);
  emailIndex.set(demo.email, demo.id);
  return stripSensitive(demo);
}

export { MOCK_RESPONSES };
