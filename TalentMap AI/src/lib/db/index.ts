import { isSupabaseConfigured } from "@/lib/supabase/config";
import type {
  AnalyticsData,
  ApiKeys,
  Candidate,
  DashboardMetrics,
  OutreachEvent,
  SearchProfile,
  SessionUser,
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
  if (isSupabaseConfigured()) return supabase.updateProfile(userId, updates);
  return local.updateLocalUser(userId, updates);
}

export async function getUserById(userId: string): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) {
    const profile = await supabase.getProfileById(userId);
    if (!profile) return null;
    const searches = await supabase.getUserSearches(userId);
    return supabase.profileToSessionUser(profile, null, searches.length);
  }
  const user = local.getLocalUser(userId);
  if (!user) return null;
  const { password_hash, api_keys, searches, candidates, outreach, ...session } = user;
  void password_hash;
  void api_keys;
  void searches;
  void candidates;
  void outreach;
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

export async function getUserSearches(userId: string): Promise<SearchProfile[]> {
  if (isSupabaseConfigured()) return supabase.getUserSearches(userId);
  return local.getUserSearches(userId);
}

export async function getSearch(userId: string, searchId: string): Promise<SearchProfile | null> {
  if (isSupabaseConfigured()) return supabase.getSearch(userId, searchId);
  return local.getSearch(userId, searchId);
}

export async function createSearch(
  userId: string,
  profile: Omit<SearchProfile, "id" | "user_id" | "created_at" | "candidate_count" | "status">
): Promise<SearchProfile> {
  if (isSupabaseConfigured()) return supabase.createSearch(userId, profile);
  return local.createSearch(userId, profile);
}

export async function getUserCandidates(userId: string, searchId?: string): Promise<Candidate[]> {
  if (isSupabaseConfigured()) return supabase.getUserCandidates(userId, searchId);
  return local.getUserCandidates(userId, searchId);
}

export async function getCandidate(userId: string, candidateId: string): Promise<Candidate | null> {
  if (isSupabaseConfigured()) return supabase.getCandidate(userId, candidateId);
  return local.getCandidate(userId, candidateId);
}

export async function updateCandidate(
  userId: string,
  candidateId: string,
  updates: Partial<Candidate>
): Promise<Candidate | null> {
  if (isSupabaseConfigured()) return supabase.updateCandidate(userId, candidateId, updates);
  return local.updateCandidate(userId, candidateId, updates);
}

export async function getUserOutreach(userId: string): Promise<OutreachEvent[]> {
  if (isSupabaseConfigured()) return supabase.getUserOutreach(userId);
  return local.getUserOutreach(userId);
}

export async function createOutreachEvent(
  userId: string,
  event: Omit<OutreachEvent, "id">
): Promise<OutreachEvent> {
  if (isSupabaseConfigured()) return supabase.createOutreachEvent(userId, event);
  return local.createOutreachEvent(userId, event);
}

export async function getAnalytics(userId: string): Promise<AnalyticsData> {
  if (isSupabaseConfigured()) return supabase.getAnalytics(userId);
  return local.getAnalytics(userId);
}

export async function getDashboardMetrics(userId: string): Promise<DashboardMetrics> {
  if (isSupabaseConfigured()) return supabase.getDashboardMetrics(userId);
  return local.getDashboardMetrics(userId);
}

export async function generateCandidateOutreach(userId: string, candidateId: string): Promise<string> {
  if (isSupabaseConfigured()) return supabase.generateCandidateOutreach(userId, candidateId);
  return local.generateCandidateOutreach(userId, candidateId);
}

export async function getUserApiKeys(userId: string): Promise<ApiKeys> {
  if (isSupabaseConfigured()) return supabase.getUserApiKeys(userId);
  return local.getUserApiKeys(userId) as ApiKeys;
}

export async function updateUserApiKeys(userId: string, keys: ApiKeys): Promise<ApiKeys> {
  if (isSupabaseConfigured()) return supabase.updateUserApiKeys(userId, keys);
  return local.updateUserApiKeys(userId, keys as Record<string, string>);
}

export async function getEffectiveApiKey(
  userId: string,
  keyName: keyof ApiKeys
): Promise<string | null> {
  if (isSupabaseConfigured()) return supabase.getEffectiveApiKey(userId, keyName);
  return local.getEffectiveApiKey(userId, keyName) || null;
}
