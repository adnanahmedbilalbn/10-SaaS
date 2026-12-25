import type { SessionUser, UserIntegrations, Post, VoiceProfile } from "@/types";
import { MOCK_POSTS, MOCK_STATS, MOCK_USER } from "@/lib/mock-data";

type StoredUser = SessionUser & {
  password_hash?: string;
  integrations: UserIntegrations;
  posts: Post[];
};

declare const globalThis: {
  __gw_users?: Map<string, StoredUser>;
  __gw_emailIndex?: Map<string, string>;
} & typeof global;

const users: Map<string, StoredUser> =
  globalThis.__gw_users ?? (globalThis.__gw_users = new Map());
const emailIndex: Map<string, string> =
  globalThis.__gw_emailIndex ?? (globalThis.__gw_emailIndex = new Map());

function hashPassword(password: string): string {
  const crypto = require("crypto") as typeof import("crypto");
  return crypto.createHash("sha256").update(password + "gw-salt").digest("hex");
}

export function createLocalUser(
  email: string,
  password: string,
  fullName: string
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
    industry: "",
    target_audience: "",
    content_goals: "",
    voice_profile: null,
    onboarding_complete: false,
    subscription_tier: null,
    subscription_status: "trialing",
    subscription_expires_at: null,
    trial_ends_at: trialEnds.toISOString(),
    stripe_customer_id: null,
    is_demo: false,
    email_verified: false,
    created_at: new Date().toISOString(),
    password_hash: hashPassword(password),
    integrations: {},
    posts: [],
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

export function updateLocalUser(id: string, updates: Partial<StoredUser>): SessionUser | null {
  const user = users.get(id);
  if (!user) return null;
  Object.assign(user, updates);
  users.set(id, user);
  return stripSensitive(user);
}

export function getLocalIntegrations(userId: string): UserIntegrations {
  return users.get(userId)?.integrations || {};
}

export function setLocalIntegrations(userId: string, integrations: UserIntegrations) {
  const user = users.get(userId);
  if (user) user.integrations = integrations;
}

export function getLocalPosts(userId: string): Post[] {
  const user = users.get(userId);
  if (!user) return [];
  if (user.posts.length > 0) return user.posts;
  return [];
}

export function setLocalPosts(userId: string, posts: Post[]) {
  const user = users.get(userId);
  if (user) user.posts = posts;
}

export function appendLocalPosts(userId: string, newPosts: Post[]): Post[] {
  const user = users.get(userId);
  if (!user) return [];
  user.posts = [...newPosts, ...user.posts];
  users.set(userId, user);
  return user.posts;
}

export function getLocalPost(userId: string, postId: string): Post | null {
  return getLocalPosts(userId).find((p) => p.id === postId) || null;
}

export function createDemoUser(): SessionUser {
  const demo: StoredUser = {
    ...MOCK_USER,
    subscription_status: "active",
    subscription_expires_at: null,
    trial_ends_at: null,
    stripe_customer_id: null,
    is_demo: true,
    password_hash: undefined,
    integrations: {
      anthropic_api_key: "demo-key",
      linkedin_access_token: "demo-token",
      twitter_bearer_token: "demo-token",
    },
    posts: MOCK_POSTS,
  };
  users.set(demo.id, demo);
  emailIndex.set(demo.email, demo.id);
  return stripSensitive(demo);
}

export function getDemoUser(): SessionUser {
  return createDemoUser();
}

export function getDemoPosts(): Post[] {
  return MOCK_POSTS;
}

export function getDemoStats() {
  return MOCK_STATS;
}

export function getDemoVoiceProfile(): VoiceProfile {
  return MOCK_USER.voice_profile!;
}

function stripSensitive(user: StoredUser): SessionUser {
  const { password_hash: _, integrations: __, posts: ___, ...session } = user;
  return session;
}

export function seedDemoIfEmpty() {
  if (!users.has(MOCK_USER.id)) {
    createDemoUser();
  }
}

seedDemoIfEmpty();
