import { isSupabaseConfigured } from "@/lib/supabase/config";
import type {
  ApiKeys,
  ChartDataPoint,
  ConnectedSource,
  DashboardMetrics,
  Review,
  RoadmapData,
  SessionUser,
  TopicCloudItem,
  TopicCluster,
  VersionRelease,
} from "@/types";
import * as local from "@/lib/store/local-db";
import * as supabase from "./supabase-db";

export { isSupabaseConfigured };

export async function getSessionUser(): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) return supabase.getSessionUserFromAuth();
  const { getSessionUser: getCookieUser } = await import("@/lib/auth/session");
  return getCookieUser();
}

export async function updateUser(
  userId: string,
  updates: Partial<SessionUser>
): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) {
    const { reviews_count, email_verified, ...profileUpdates } = updates;
    void reviews_count;
    void email_verified;
    return supabase.updateProfile(userId, profileUpdates);
  }
  return local.updateLocalUser(userId, updates);
}

export async function getUserById(userId: string): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) {
    const profile = await supabase.getProfileById(userId);
    if (!profile) return null;
    const reviewsCount = (await supabase.getUserReviews(userId)).length;
    return supabase.profileToSessionUser(profile, null, reviewsCount);
  }
  const user = local.getLocalUser(userId);
  if (!user) return null;
  const { password_hash, api_keys, reviews, clusters, sources, roadmap, ...session } = user;
  void password_hash;
  void api_keys;
  void reviews;
  void clusters;
  void sources;
  void roadmap;
  return session;
}

export async function getUserByStripeCustomer(customerId: string): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) {
    const profile = await supabase.getProfileByStripeCustomer(customerId);
    return profile ? supabase.profileToSessionUser(profile) : null;
  }
  return null;
}

export async function seedNewUser(userId: string): Promise<void> {
  if (isSupabaseConfigured()) return supabase.seedDataForUser(userId);
}

export async function ensureDemoUser(): Promise<{ email: string; password: string } | null> {
  if (isSupabaseConfigured()) return supabase.ensureDemoUser();
  return null;
}

export function createDemoUserLocal(): SessionUser {
  return local.createDemoUser();
}

export function authenticateLocalUser(email: string, password: string): SessionUser | null {
  return local.authenticateLocalUser(email, password);
}

export function createLocalUser(
  email: string,
  password: string,
  fullName: string,
  verified = false
): SessionUser {
  return local.createLocalUser(email, password, fullName, verified);
}

export function updateLocalPassword(email: string, password: string): boolean {
  return local.updateLocalPassword(email, password);
}

export function verifyLocalEmail(email: string): boolean {
  return local.verifyLocalEmail(email);
}

export function getLocalUserByEmail(email: string) {
  return local.getLocalUserByEmail(email);
}

export async function getUserReviews(userId: string): Promise<Review[]> {
  if (isSupabaseConfigured()) return supabase.getUserReviews(userId);
  return local.getUserReviews(userId);
}

export async function getReview(userId: string, reviewId: string): Promise<Review | null> {
  if (isSupabaseConfigured()) return supabase.getReview(userId, reviewId);
  return local.getReview(userId, reviewId);
}

export async function updateReview(
  userId: string,
  reviewId: string,
  updates: Partial<Review>
): Promise<Review | null> {
  if (isSupabaseConfigured()) return supabase.updateReview(userId, reviewId, updates);
  return local.updateReview(userId, reviewId, updates);
}

export async function getUserClusters(userId: string): Promise<TopicCluster[]> {
  if (isSupabaseConfigured()) return supabase.getUserClusters(userId);
  return local.getUserClusters(userId);
}

export async function getCluster(userId: string, clusterId: string): Promise<TopicCluster | null> {
  if (isSupabaseConfigured()) return supabase.getCluster(userId, clusterId);
  return local.getCluster(userId, clusterId);
}

export async function getUserSources(userId: string): Promise<ConnectedSource[]> {
  if (isSupabaseConfigured()) return supabase.getUserSources(userId);
  return local.getUserSources(userId);
}

export async function connectSource(
  userId: string,
  source: ConnectedSource
): Promise<ConnectedSource> {
  if (isSupabaseConfigured()) return supabase.connectSource(userId, source);
  return local.connectSource(userId, source);
}

export async function getDashboardMetrics(userId: string): Promise<DashboardMetrics> {
  if (isSupabaseConfigured()) return supabase.getDashboardMetrics(userId);
  return local.getDashboardMetrics(userId);
}

export async function getChartData(userId: string): Promise<ChartDataPoint[]> {
  if (isSupabaseConfigured()) return supabase.getChartData(userId);
  return local.getChartData(userId);
}

export async function getTopicCloud(userId: string): Promise<TopicCloudItem[]> {
  if (isSupabaseConfigured()) return supabase.getTopicCloud(userId);
  return local.getTopicCloud(userId);
}

export async function getVersionReleases(userId: string): Promise<VersionRelease[]> {
  if (isSupabaseConfigured()) return supabase.getVersionReleases(userId);
  return local.getVersionReleases(userId);
}

export async function getRoadmap(userId: string): Promise<RoadmapData> {
  if (isSupabaseConfigured()) return supabase.getRoadmap(userId);
  return local.getRoadmap(userId);
}

export async function getUnrespondedReviews(userId: string): Promise<Review[]> {
  if (isSupabaseConfigured()) return supabase.getUnrespondedReviews(userId);
  return local.getUnrespondedReviews(userId);
}

export function generateMockResponse(review: Review, appName: string): string {
  return local.generateMockResponse(review, appName);
}

export async function getUserApiKeys(userId: string): Promise<ApiKeys> {
  if (isSupabaseConfigured()) return supabase.getUserApiKeys(userId);
  return local.getUserApiKeys(userId);
}

export async function updateUserApiKeys(userId: string, keys: ApiKeys): Promise<ApiKeys> {
  if (isSupabaseConfigured()) return supabase.updateUserApiKeys(userId, keys);
  return local.updateUserApiKeys(userId, keys);
}

export async function getEffectiveApiKey(
  userId: string,
  keyName: keyof ApiKeys
): Promise<string | null> {
  if (isSupabaseConfigured()) return supabase.getEffectiveApiKey(userId, keyName);
  return local.getEffectiveApiKey(userId, keyName) || null;
}
