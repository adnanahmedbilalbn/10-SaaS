import type {
  SessionUser,
  SearchProfile,
  Candidate,
  OutreachEvent,
  AnalyticsData,
  DashboardMetrics,
} from "@/types";
import {
  MOCK_USER,
  MOCK_SEARCHES,
  MOCK_CANDIDATES,
  MOCK_OUTREACH,
  MOCK_ANALYTICS,
  generateOutreachEmail,
} from "@/lib/mock-data";

type StoredUser = SessionUser & {
  password_hash?: string;
  api_keys: Record<string, string>;
  searches: SearchProfile[];
  candidates: Candidate[];
  outreach: OutreachEvent[];
};

declare const globalThis: {
  __tm_users?: Map<string, StoredUser>;
  __tm_emailIndex?: Map<string, string>;
} & typeof global;

const users: Map<string, StoredUser> =
  globalThis.__tm_users ?? (globalThis.__tm_users = new Map());
const emailIndex: Map<string, string> =
  globalThis.__tm_emailIndex ?? (globalThis.__tm_emailIndex = new Map());

function hashPassword(password: string): string {
  const crypto = require("crypto") as typeof import("crypto");
  return crypto.createHash("sha256").update(password + "tm-salt").digest("hex");
}

function stripSensitive(user: StoredUser): SessionUser {
  const { password_hash: _, api_keys: __, searches, candidates: ___, outreach: ____, ...session } = user;
  return { ...session, searches_count: searches.length };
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
    email_verified: verified,
    subscription_tier: null,
    subscription_status: "trialing",
    subscription_expires_at: null,
    trial_ends_at: trialEnds.toISOString(),
    stripe_customer_id: null,
    is_demo: false,
    created_at: new Date().toISOString(),
    searches_count: 0,
    password_hash: hashPassword(password),
    api_keys: {},
    searches: [],
    candidates: [],
    outreach: [],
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

export function getUserApiKeys(userId: string): Record<string, string> {
  return users.get(userId)?.api_keys || {};
}

export function updateUserApiKeys(userId: string, keys: Record<string, string>): Record<string, string> {
  const user = users.get(userId);
  if (!user) return {};
  user.api_keys = { ...user.api_keys, ...keys };
  users.set(userId, user);
  return user.api_keys;
}

export function getEffectiveApiKey(userId: string, key: string): string | undefined {
  const userKeys = getUserApiKeys(userId);
  if (userKeys[key]) return userKeys[key];

  const envMap: Record<string, string | undefined> = {
    anthropic_key: process.env.ANTHROPIC_API_KEY,
    proxycurl_key: process.env.PROXYCURL_API_KEY,
    github_token: process.env.GITHUB_TOKEN,
    hunter_io_key: process.env.HUNTER_IO_API_KEY,
    perplexity_key: process.env.PERPLEXITY_API_KEY,
    resend_api_key: process.env.RESEND_API_KEY,
  };
  return envMap[key];
}

export function getUserSearches(userId: string): SearchProfile[] {
  const user = users.get(userId);
  if (!user || user.searches.length === 0) {
    if (user?.is_demo) return MOCK_SEARCHES;
    return user?.searches || [];
  }
  return user.searches;
}

export function getSearch(userId: string, searchId: string): SearchProfile | null {
  return getUserSearches(userId).find((s) => s.id === searchId) || null;
}

export function createSearch(userId: string, profile: Omit<SearchProfile, "id" | "user_id" | "created_at" | "candidate_count" | "status">): SearchProfile {
  const user = users.get(userId);
  if (!user) throw new Error("User not found");

  const search: SearchProfile = {
    ...profile,
    id: `search-${Date.now()}`,
    user_id: userId,
    status: "sourcing",
    created_at: new Date().toISOString(),
    candidate_count: 0,
  };

  user.searches.push(search);
  users.set(userId, user);
  return search;
}

export function getUserCandidates(userId: string, searchId?: string): Candidate[] {
  const user = users.get(userId);
  if (!user || (user.candidates.length === 0 && user.is_demo)) {
    const candidates = user?.is_demo ? MOCK_CANDIDATES : [];
    return searchId ? candidates.filter((c) => c.search_id === searchId) : candidates;
  }
  const candidates = user?.candidates || [];
  return searchId ? candidates.filter((c) => c.search_id === searchId) : candidates;
}

export function getCandidate(userId: string, candidateId: string): Candidate | null {
  return getUserCandidates(userId).find((c) => c.id === candidateId) || null;
}

export function updateCandidate(userId: string, candidateId: string, updates: Partial<Candidate>): Candidate | null {
  const user = users.get(userId);
  if (!user) {
    if (userId === MOCK_USER.id) {
      const idx = MOCK_CANDIDATES.findIndex((c) => c.id === candidateId);
      if (idx >= 0) {
        MOCK_CANDIDATES[idx] = { ...MOCK_CANDIDATES[idx], ...updates };
        return MOCK_CANDIDATES[idx];
      }
    }
    return null;
  }
  const idx = user.candidates.findIndex((c) => c.id === candidateId);
  if (idx < 0) {
    const mockIdx = MOCK_CANDIDATES.findIndex((c) => c.id === candidateId);
    if (mockIdx >= 0 && user.is_demo) {
      MOCK_CANDIDATES[mockIdx] = { ...MOCK_CANDIDATES[mockIdx], ...updates };
      return MOCK_CANDIDATES[mockIdx];
    }
    return null;
  }
  user.candidates[idx] = { ...user.candidates[idx], ...updates };
  users.set(userId, user);
  return user.candidates[idx];
}

export function getUserOutreach(userId: string): OutreachEvent[] {
  const user = users.get(userId);
  if (!user || (user.outreach.length === 0 && user.is_demo)) return MOCK_OUTREACH;
  return user?.outreach || [];
}

export function createOutreachEvent(userId: string, event: Omit<OutreachEvent, "id">): OutreachEvent {
  const user = users.get(userId);
  const outreach: OutreachEvent = { ...event, id: `out-${Date.now()}` };
  if (user) {
    user.outreach.push(outreach);
    users.set(userId, user);
  }
  return outreach;
}

export function getAnalytics(userId: string): AnalyticsData {
  const user = users.get(userId);
  if (!user || user.is_demo) return MOCK_ANALYTICS;
  const outreach = user.outreach;
  const sent = outreach.length;
  const opened = outreach.filter((o) => o.opened).length;
  const replied = outreach.filter((o) => o.replied).length;
  return {
    emails_sent: sent,
    emails_opened: opened,
    emails_replied: replied,
    reply_rate: sent ? Math.round((replied / sent) * 100) : 0,
    source_effectiveness: [],
    best_patterns: [],
    best_send_times: [],
    weekly_trend: [],
  };
}

export function getDashboardMetrics(userId: string): DashboardMetrics {
  const searches = getUserSearches(userId);
  const candidates = getUserCandidates(userId);
  const analytics = getAnalytics(userId);

  return {
    activeSearches: searches.filter((s) => s.status === "active" || s.status === "sourcing").length,
    totalCandidates: candidates.length,
    replyRate: analytics.reply_rate,
    pendingOutreach: candidates.filter((c) => c.status === "reviewed" || c.status === "sourced").length,
  };
}

export function generateCandidateOutreach(userId: string, candidateId: string): string {
  const candidate = getCandidate(userId, candidateId);
  if (!candidate) return "";
  const search = getSearch(userId, candidate.search_id);
  const user = getLocalUser(userId);
  const company = user?.company || "our company";
  const role = search?.title || "open role";
  return generateOutreachEmail(candidate, role, company);
}

export function createDemoUser(): SessionUser {
  const demo: StoredUser = {
    ...MOCK_USER,
    password_hash: undefined,
    api_keys: {},
    searches: MOCK_SEARCHES.map((s) => ({ ...s, user_id: MOCK_USER.id })),
    candidates: MOCK_CANDIDATES.map((c) => ({ ...c, user_id: MOCK_USER.id })),
    outreach: MOCK_OUTREACH.map((o) => ({ ...o, user_id: MOCK_USER.id })),
  };

  users.set(demo.id, demo);
  emailIndex.set(demo.email, demo.id);
  return stripSensitive(demo);
}
