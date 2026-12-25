import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { BusinessContext, ContentSlot, DashboardData, Review, SessionUser } from "@/types";
import * as local from "@/lib/store/local-db";
import * as supabase from "./supabase-db";

export { isSupabaseConfigured };

export async function getUserById(userId: string): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) {
    const profile = await supabase.getProfileById(userId);
    return profile ? supabase.profileToSessionUser(profile) : null;
  }
  const user = local.getLocalUser(userId);
  if (!user) return null;
  const {
    password_hash,
    business_context,
    dashboard,
    reviews,
    content_calendar,
    rankings,
    competitors,
    neighborhood,
    weather_triggers,
    sms_campaigns,
    ...session
  } = user;
  void password_hash;
  void business_context;
  void dashboard;
  void reviews;
  void content_calendar;
  void rankings;
  void competitors;
  void neighborhood;
  void weather_triggers;
  void sms_campaigns;
  return session;
}

export async function getUserByStripeCustomer(customerId: string): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) {
    const profile = await supabase.getProfileByStripeCustomer(customerId);
    return profile ? supabase.profileToSessionUser(profile) : null;
  }
  return null;
}

export async function updateUser(
  userId: string,
  updates: Partial<SessionUser & { stripe_customer_id?: string | null }>
): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) return supabase.updateProfile(userId, updates);
  return local.updateLocalUser(userId, updates);
}

export async function seedNewUser(userId: string, firstName?: string): Promise<void> {
  if (isSupabaseConfigured()) return supabase.seedUserData(userId, firstName);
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
  businessName: string,
  businessType: string,
  city: string
): SessionUser {
  return local.createLocalUser(email, password, fullName, businessName, businessType, city);
}

export async function getDashboard(userId: string): Promise<DashboardData | null> {
  if (isSupabaseConfigured()) return supabase.getDashboard(userId);
  return local.getDashboard(userId);
}

export async function getReviews(userId: string): Promise<Review[]> {
  if (isSupabaseConfigured()) return supabase.getReviews(userId);
  return local.getReviews(userId);
}

export async function updateReview(
  userId: string,
  reviewId: string,
  updates: Partial<Review>
): Promise<Review | null> {
  if (isSupabaseConfigured()) return supabase.updateReview(userId, reviewId, updates);
  return local.updateReview(userId, reviewId, updates);
}

export async function generateReviewDraft(userId: string, reviewId: string): Promise<string | null> {
  if (isSupabaseConfigured()) return supabase.generateReviewDraft(userId, reviewId);
  return local.generateReviewDraft(userId, reviewId);
}

export async function getContentCalendar(userId: string): Promise<ContentSlot[]> {
  if (isSupabaseConfigured()) return supabase.getContentCalendar(userId);
  return local.getContentCalendar(userId);
}

export async function completeSetup(
  userId: string,
  context: Partial<BusinessContext>
): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) return supabase.completeSetup(userId, context);
  return local.completeSetup(userId, context);
}

export async function getIntelligenceData(userId: string) {
  if (isSupabaseConfigured()) return supabase.getIntelligenceData(userId);
  return local.getIntelligenceData(userId);
}

export async function getCampaignData(userId: string) {
  if (isSupabaseConfigured()) return supabase.getCampaignData(userId);
  return local.getCampaignData(userId);
}
