import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  MOCK_BUSINESS_CONTEXT,
  MOCK_CONTENT_CALENDAR,
  MOCK_DASHBOARD,
  MOCK_COMPETITORS,
  MOCK_NEIGHBORHOOD,
  MOCK_RANKINGS,
  MOCK_REVIEWS,
  MOCK_SMS_CAMPAIGNS,
  MOCK_USER,
  MOCK_WEATHER_TRIGGERS,
  AI_RESPONSE_TEMPLATE,
} from "@/lib/mock-data";
import type {
  BusinessContext,
  Competitor,
  ContentSlot,
  DashboardData,
  NeighborhoodInsight,
  RankingTerm,
  Review,
  SessionUser,
  SmsCampaign,
  WeatherTrigger,
} from "@/types";

type ProfileRow = {
  id: string;
  email: string;
  full_name: string;
  business_name: string;
  business_type: string;
  city: string;
  owner_first_name: string;
  is_demo: boolean;
  setup_complete: boolean;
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
    platform: row.platform as Review["platform"],
    rating: row.rating as number,
    text: row.text as string,
    author: row.author as string,
    date: row.review_date as string,
    status: row.status as Review["status"],
    response: (row.response as string) || undefined,
    is_negative: row.is_negative as boolean,
  };
}

function reviewToRow(userId: string, review: Review) {
  return {
    id: review.id,
    user_id: userId,
    platform: review.platform,
    rating: review.rating,
    text: review.text,
    author: review.author,
    review_date: review.date,
    status: review.status,
    response: review.response || null,
    is_negative: review.is_negative ?? false,
  };
}

function rowToContentSlot(row: Record<string, unknown>): ContentSlot {
  return {
    id: row.id as string,
    day: row.day as string,
    date: row.slot_date as string,
    status: row.status as ContentSlot["status"],
    title: (row.title as string) || undefined,
    caption: (row.caption as string) || undefined,
    hashtags: (row.hashtags as string[]) || undefined,
    best_time: (row.best_time as string) || undefined,
    image_prompt: (row.image_prompt as string) || undefined,
    platform: (row.platform as string) || undefined,
  };
}

function contentSlotToRow(userId: string, slot: ContentSlot) {
  return {
    id: slot.id,
    user_id: userId,
    day: slot.day,
    slot_date: slot.date,
    status: slot.status,
    title: slot.title || null,
    caption: slot.caption || null,
    hashtags: slot.hashtags || null,
    best_time: slot.best_time || null,
    image_prompt: slot.image_prompt || null,
    platform: slot.platform || null,
  };
}

export function profileToSessionUser(profile: ProfileRow, authUser?: User | null): SessionUser {
  return {
    id: profile.id,
    email: profile.email,
    full_name: profile.full_name,
    business_name: profile.business_name,
    business_type: profile.business_type,
    city: profile.city,
    owner_first_name: profile.owner_first_name,
    is_demo: profile.is_demo,
    setup_complete: profile.setup_complete,
    email_verified: profile.is_demo || Boolean(authUser?.email_confirmed_at),
    subscription_tier: profile.subscription_tier,
    subscription_status: profile.subscription_status,
    subscription_expires_at: profile.subscription_expires_at,
    trial_ends_at: profile.trial_ends_at,
    stripe_customer_id: profile.stripe_customer_id,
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
  return profileToSessionUser(profile, user);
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
  return profileToSessionUser(data as ProfileRow);
}

export async function seedUserData(userId: string, firstName = "Owner"): Promise<void> {
  const admin = createAdminClient();

  const { count: reviewCount } = await admin
    .from("reviews")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  if (!reviewCount) {
    const reviews = MOCK_REVIEWS.map((r) => reviewToRow(userId, { ...r }));
    await admin.from("reviews").insert(reviews);
  }

  const { count: contentCount } = await admin
    .from("content_calendar")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  if (!contentCount) {
    const slots = MOCK_CONTENT_CALENDAR.map((c) => contentSlotToRow(userId, { ...c }));
    await admin.from("content_calendar").insert(slots);
  }

  const dashboard: DashboardData = {
    ...MOCK_DASHBOARD,
    greeting: `Good morning, ${firstName}`,
  };

  await admin.from("user_dashboard").upsert({ user_id: userId, data: dashboard });

  await admin.from("user_intelligence").upsert({
    user_id: userId,
    rankings: MOCK_RANKINGS,
    competitors: MOCK_COMPETITORS,
    neighborhood: MOCK_NEIGHBORHOOD,
  });

  await admin.from("user_campaigns").upsert({
    user_id: userId,
    weather_triggers: MOCK_WEATHER_TRIGGERS,
    sms_campaigns: MOCK_SMS_CAMPAIGNS,
  });

  await admin.from("business_context").upsert({
    user_id: userId,
    ...MOCK_BUSINESS_CONTEXT,
  });
}

export async function ensureDemoUser(): Promise<{ email: string; password: string }> {
  const email = process.env.DEMO_USER_EMAIL || "demo@localpulse.ai";
  const password = process.env.DEMO_USER_PASSWORD || "DemoLocalPulse2026!";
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
        full_name: MOCK_USER.full_name,
        business_name: MOCK_USER.business_name,
        business_type: MOCK_USER.business_type,
        city: MOCK_USER.city,
      },
    });
    if (error) throw error;
    if (!created.user) throw new Error("Failed to create demo user");

    await admin
      .from("profiles")
      .update({
        full_name: MOCK_USER.full_name,
        business_name: MOCK_USER.business_name,
        business_type: MOCK_USER.business_type,
        city: MOCK_USER.city,
        owner_first_name: MOCK_USER.owner_first_name,
        is_demo: true,
        setup_complete: true,
        subscription_tier: "solo",
        subscription_status: "active",
        trial_ends_at: null,
      })
      .eq("id", created.user.id);

    await seedUserData(created.user.id, MOCK_USER.owner_first_name);
  } else {
    await admin
      .from("profiles")
      .update({
        is_demo: true,
        setup_complete: true,
        subscription_tier: "solo",
        subscription_status: "active",
      })
      .eq("id", existing.id);
    await seedUserData(existing.id, MOCK_USER.owner_first_name);
  }

  return { email, password };
}

export async function getDashboard(userId: string): Promise<DashboardData | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("user_dashboard").select("data").eq("user_id", userId).maybeSingle();
  if (!data?.data) return null;
  return data.data as DashboardData;
}

export async function getReviews(userId: string): Promise<Review[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("reviews")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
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
  const existing = await getReview(userId, reviewId);
  if (!existing) return null;

  const merged = { ...existing, ...updates };
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("reviews")
    .update({
      status: merged.status,
      response: merged.response || null,
      is_negative: merged.is_negative ?? false,
    })
    .eq("user_id", userId)
    .eq("id", reviewId)
    .select("*")
    .single();
  if (error || !data) return null;
  return rowToReview(data);
}

export async function generateReviewDraft(userId: string, reviewId: string): Promise<string | null> {
  const profile = await getProfileById(userId);
  const review = await getReview(userId, reviewId);
  if (!profile || !review) return null;

  const admin = createAdminClient();
  const { data: ctx } = await admin
    .from("business_context")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  const context: BusinessContext = ctx
    ? {
        cuisine_or_service: ctx.cuisine_or_service,
        price_point: ctx.price_point,
        unique_selling_points: ctx.unique_selling_points || [],
        target_customer: ctx.target_customer,
        slowest_days_times: ctx.slowest_days_times,
      }
    : MOCK_BUSINESS_CONTEXT;

  const sessionUser = profileToSessionUser(profile);
  return AI_RESPONSE_TEMPLATE(review, sessionUser, context);
}

export async function getContentCalendar(userId: string): Promise<ContentSlot[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("content_calendar")
    .select("*")
    .eq("user_id", userId)
    .order("slot_date", { ascending: true });
  if (error || !data) return [];
  return data.map((row) => rowToContentSlot(row));
}

export async function completeSetup(
  userId: string,
  context: Partial<BusinessContext>
): Promise<SessionUser | null> {
  const profile = await getProfileById(userId);
  if (!profile) return null;

  const admin = createAdminClient();
  await admin
    .from("business_context")
    .update({
      cuisine_or_service: context.cuisine_or_service,
      price_point: context.price_point,
      unique_selling_points: context.unique_selling_points,
      target_customer: context.target_customer,
      slowest_days_times: context.slowest_days_times,
    })
    .eq("user_id", userId);

  const dashboard: DashboardData = {
    ...MOCK_DASHBOARD,
    greeting: `Good morning, ${profile.owner_first_name}`,
  };
  await admin.from("user_dashboard").upsert({ user_id: userId, data: dashboard });

  await admin.from("reviews").delete().eq("user_id", userId);
  const reviews = MOCK_REVIEWS.map((r) => reviewToRow(userId, { ...r }));
  await admin.from("reviews").insert(reviews);

  const { data, error } = await admin
    .from("profiles")
    .update({ setup_complete: true })
    .eq("id", userId)
    .select("*")
    .single();
  if (error || !data) return null;
  return profileToSessionUser(data as ProfileRow);
}

export async function getIntelligenceData(userId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_intelligence")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return null;
  return {
    rankings: (data.rankings as RankingTerm[]) || [],
    competitors: (data.competitors as Competitor[]) || [],
    neighborhood: (data.neighborhood as NeighborhoodInsight[]) || [],
  };
}

export async function getCampaignData(userId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_campaigns")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return null;
  return {
    weather_triggers: (data.weather_triggers as WeatherTrigger[]) || [],
    sms_campaigns: (data.sms_campaigns as SmsCampaign[]) || [],
  };
}
