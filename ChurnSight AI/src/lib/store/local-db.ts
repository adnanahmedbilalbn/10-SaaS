import crypto from "crypto";
import type { SessionUser, Account, ApiKeys, AlertConfig, RiskLevel } from "@/types";
import { MOCK_ACCOUNTS, MOCK_USER } from "@/lib/mock-data";

type StoredUser = SessionUser & {
  password_hash?: string;
  api_keys: ApiKeys;
  alert_config: AlertConfig;
  accounts: Account[];
};

declare const globalThis: {
  __cs_users?: Map<string, StoredUser>;
  __cs_emailIndex?: Map<string, string>;
} & typeof global;

const users: Map<string, StoredUser> =
  globalThis.__cs_users ?? (globalThis.__cs_users = new Map());
const emailIndex: Map<string, string> =
  globalThis.__cs_emailIndex ?? (globalThis.__cs_emailIndex = new Map());

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "cs-salt").digest("hex");
}

function stripSensitive(user: StoredUser): SessionUser {
  const { password_hash: _, api_keys: __, alert_config: ___, accounts: ____, ...session } = user;
  return session;
}

const defaultAlertConfig: AlertConfig = {
  new_high_risk: true,
  risk_change_threshold: 20,
  inactive_login_days: 30,
  renewal_risk_threshold: 60,
  slack_enabled: false,
  email_enabled: true,
};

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
    password_hash: hashPassword(password),
    api_keys: {},
    alert_config: defaultAlertConfig,
    accounts: MOCK_ACCOUNTS.map((a) => ({ ...a, user_id: id })),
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

export function getUserAccounts(userId: string): Account[] {
  const user = users.get(userId);
  return user?.accounts || [];
}

export function getUserAccount(userId: string, accountId: string): Account | null {
  const user = users.get(userId);
  return user?.accounts.find((a) => a.id === accountId) || null;
}

function riskLevelFromScore(score: number): RiskLevel {
  if (score >= 70) return "critical";
  if (score >= 50) return "high";
  if (score >= 35) return "medium";
  if (score >= 20) return "low";
  return "safe";
}

export function recalculateUserRisks(userId: string): Account[] {
  const user = users.get(userId);
  if (!user) return [];

  user.accounts = user.accounts.map((account) => {
    const delta = Math.floor(Math.random() * 9) - 4;
    const risk_score = Math.max(5, Math.min(99, account.risk_score + delta));
    const health_score = Math.max(5, Math.min(99, 100 - risk_score + Math.floor(Math.random() * 6) - 3));
    const trend =
      delta > 2 ? "down" : delta < -2 ? "up" : account.trend;

    return {
      ...account,
      risk_score,
      health_score,
      risk_level: riskLevelFromScore(risk_score),
      trend,
      days_since_login: Math.max(0, account.days_since_login + (delta > 0 ? 1 : 0)),
    };
  });

  users.set(userId, user);
  return user.accounts;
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

export function getUserAlertConfig(userId: string): AlertConfig {
  return users.get(userId)?.alert_config || defaultAlertConfig;
}

export function updateUserAlertConfig(userId: string, config: Partial<AlertConfig>): AlertConfig {
  const user = users.get(userId);
  if (!user) return defaultAlertConfig;
  user.alert_config = { ...user.alert_config, ...config };
  users.set(userId, user);
  return user.alert_config;
}

export function createDemoUser(): SessionUser {
  const demo: StoredUser = {
    ...MOCK_USER,
    password_hash: undefined,
    api_keys: {},
    alert_config: defaultAlertConfig,
    accounts: MOCK_ACCOUNTS.map((a) => ({ ...a, user_id: MOCK_USER.id })),
  };
  users.set(demo.id, demo);
  emailIndex.set(demo.email, demo.id);
  return stripSensitive(demo);
}

export function getDemoUser(): SessionUser {
  const existing = users.get(MOCK_USER.id);
  if (existing) return stripSensitive(existing);
  return createDemoUser();
}

seedDemoIfEmpty();
function seedDemoIfEmpty() {
  if (!users.has(MOCK_USER.id)) createDemoUser();
}
