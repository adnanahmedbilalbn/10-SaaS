import type {
  SessionUser,
  BusinessContext,
  Review,
  DashboardData,
  ContentSlot,
  RankingTerm,
  Competitor,
  NeighborhoodInsight,
  WeatherTrigger,
  SmsCampaign,
} from "@/types";
import {
  MOCK_USER,
  MOCK_BUSINESS_CONTEXT,
  MOCK_DASHBOARD,
  MOCK_REVIEWS,
  MOCK_CONTENT_CALENDAR,
  MOCK_RANKINGS,
  MOCK_COMPETITORS,
  MOCK_NEIGHBORHOOD,
  MOCK_WEATHER_TRIGGERS,
  MOCK_SMS_CAMPAIGNS,
  AI_RESPONSE_TEMPLATE,
} from "@/lib/mock-data";

type StoredUser = SessionUser & {
  password_hash?: string;
  business_context: BusinessContext;
  dashboard: DashboardData;
  reviews: Review[];
  content_calendar: ContentSlot[];
  rankings: RankingTerm[];
  competitors: Competitor[];
  neighborhood: NeighborhoodInsight[];
  weather_triggers: WeatherTrigger[];
  sms_campaigns: SmsCampaign[];
};

// Use globalThis to survive Next.js dev-mode hot-module reloads
declare const globalThis: {
  __lp_users?: Map<string, StoredUser>;
  __lp_emailIndex?: Map<string, string>;
} & typeof global;

const users: Map<string, StoredUser> =
  globalThis.__lp_users ?? (globalThis.__lp_users = new Map());
const emailIndex: Map<string, string> =
  globalThis.__lp_emailIndex ?? (globalThis.__lp_emailIndex = new Map());

function hashPassword(password: string): string {
  const crypto = require("crypto") as typeof import("crypto");
  return crypto.createHash("sha256").update(password + "lp-salt").digest("hex");
}

function stripSensitive(user: StoredUser): SessionUser {
  const {
    password_hash: _,
    business_context: __,
    dashboard: ___,
    reviews: ____,
    content_calendar: _____,
    rankings: ______,
    competitors: _______,
    neighborhood: ________,
    weather_triggers: _________,
    sms_campaigns: __________,
    ...session
  } = user;
  return session;
}

function seedUserData(overrides: Partial<StoredUser> & Pick<StoredUser, "id" | "email">): StoredUser {
  const firstName = overrides.owner_first_name || overrides.full_name?.split(" ")[0] || "Owner";
  return {
    id: overrides.id,
    email: overrides.email,
    full_name: overrides.full_name || "Business Owner",
    business_name: overrides.business_name || "My Business",
    business_type: overrides.business_type || "Local Business",
    city: overrides.city || "Portland",
    owner_first_name: firstName,
    is_demo: overrides.is_demo ?? false,
    subscription_tier: overrides.subscription_tier ?? "solo",
    subscription_status: overrides.subscription_status ?? "trialing",
    subscription_expires_at: overrides.subscription_expires_at ?? null,
    trial_ends_at: overrides.trial_ends_at ?? null,
    email_verified: overrides.email_verified ?? true,
    setup_complete: overrides.setup_complete ?? false,
    password_hash: overrides.password_hash,
    business_context: overrides.business_context ?? { ...MOCK_BUSINESS_CONTEXT },
    dashboard: {
      ...MOCK_DASHBOARD,
      greeting: `Good morning, ${firstName}`,
      ...overrides.dashboard,
    },
    reviews: overrides.reviews ?? MOCK_REVIEWS.map((r) => ({ ...r })),
    content_calendar: overrides.content_calendar ?? MOCK_CONTENT_CALENDAR.map((c) => ({ ...c })),
    rankings: overrides.rankings ?? MOCK_RANKINGS.map((r) => ({ ...r })),
    competitors: overrides.competitors ?? MOCK_COMPETITORS.map((c) => ({ ...c })),
    neighborhood: overrides.neighborhood ?? MOCK_NEIGHBORHOOD.map((n) => ({ ...n })),
    weather_triggers: overrides.weather_triggers ?? MOCK_WEATHER_TRIGGERS.map((w) => ({ ...w })),
    sms_campaigns: overrides.sms_campaigns ?? MOCK_SMS_CAMPAIGNS.map((s) => ({ ...s })),
  };
}

export function createLocalUser(
  email: string,
  password: string,
  fullName: string,
  businessName: string,
  businessType: string,
  city: string
): SessionUser {
  if (emailIndex.has(email.toLowerCase())) {
    throw new Error("Email already registered");
  }

  const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const trialEnds = new Date();
  trialEnds.setDate(trialEnds.getDate() + 14);
  const firstName = fullName.split(" ")[0] || "Owner";

  const user = seedUserData({
    id,
    email: email.toLowerCase(),
    full_name: fullName,
    business_name: businessName,
    business_type: businessType,
    city,
    owner_first_name: firstName,
    subscription_tier: null,
    subscription_status: "trialing",
    trial_ends_at: trialEnds.toISOString(),
    email_verified: true,
    setup_complete: false,
    password_hash: hashPassword(password),
    dashboard: { ...MOCK_DASHBOARD, greeting: `Welcome, ${firstName}` },
    reviews: [],
    content_calendar: MOCK_CONTENT_CALENDAR.map((c) => ({ ...c })),
  });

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

export function updateLocalUser(id: string, updates: Partial<StoredUser>): SessionUser | null {
  const user = users.get(id);
  if (!user) return null;
  Object.assign(user, updates);
  users.set(id, user);
  return stripSensitive(user);
}

export function createDemoUser(): SessionUser {
  const demo = seedUserData({
    ...MOCK_USER,
    password_hash: undefined,
    subscription_status: "active",
    email_verified: true,
    setup_complete: true,
  });

  users.set(demo.id, demo);
  emailIndex.set(demo.email, demo.id);
  return stripSensitive(demo);
}

export function getDashboard(userId: string): DashboardData | null {
  return users.get(userId)?.dashboard ?? null;
}

export function getReviews(userId: string): Review[] {
  return users.get(userId)?.reviews ?? [];
}

export function getReview(userId: string, reviewId: string): Review | null {
  return getReviews(userId).find((r) => r.id === reviewId) ?? null;
}

export function updateReview(userId: string, reviewId: string, updates: Partial<Review>): Review | null {
  const user = users.get(userId);
  if (!user) return null;
  const idx = user.reviews.findIndex((r) => r.id === reviewId);
  if (idx === -1) return null;
  user.reviews[idx] = { ...user.reviews[idx], ...updates };
  users.set(userId, user);
  return user.reviews[idx];
}

export function generateReviewDraft(userId: string, reviewId: string): string | null {
  const user = users.get(userId);
  if (!user) return null;
  const review = user.reviews.find((r) => r.id === reviewId);
  if (!review) return null;
  return AI_RESPONSE_TEMPLATE(review, stripSensitive(user), user.business_context);
}

export function getContentCalendar(userId: string): ContentSlot[] {
  return users.get(userId)?.content_calendar ?? [];
}

export function completeSetup(
  userId: string,
  context: Partial<BusinessContext>
): SessionUser | null {
  const user = users.get(userId);
  if (!user) return null;
  user.business_context = { ...user.business_context, ...context };
  user.setup_complete = true;
  user.dashboard = {
    ...MOCK_DASHBOARD,
    greeting: `Good morning, ${user.owner_first_name}`,
  };
  user.reviews = MOCK_REVIEWS.map((r) => ({ ...r }));
  users.set(userId, user);
  return stripSensitive(user);
}

export function getIntelligenceData(userId: string) {
  const user = users.get(userId);
  if (!user) return null;
  return {
    rankings: user.rankings,
    competitors: user.competitors,
    neighborhood: user.neighborhood,
  };
}

export function getCampaignData(userId: string) {
  const user = users.get(userId);
  if (!user) return null;
  return {
    weather_triggers: user.weather_triggers,
    sms_campaigns: user.sms_campaigns,
  };
}
