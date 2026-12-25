import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Account, ActivityEvent, AlertConfig, ApiKeys, SessionUser } from "@/types";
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
    return profile ? supabase.profileToSessionUser(profile) : null;
  }
  const user = local.getLocalUser(userId);
  if (!user) return null;
  const { password_hash, api_keys, alert_config, accounts, ...session } = user;
  void password_hash;
  void api_keys;
  void alert_config;
  void accounts;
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
  if (isSupabaseConfigured()) return supabase.seedAccountsForUser(userId);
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

export async function getUserAccounts(userId: string): Promise<Account[]> {
  if (isSupabaseConfigured()) return supabase.getUserAccounts(userId);
  return local.getUserAccounts(userId);
}

export async function getUserAccount(userId: string, accountId: string): Promise<Account | null> {
  if (isSupabaseConfigured()) return supabase.getUserAccount(userId, accountId);
  return local.getUserAccount(userId, accountId);
}

export async function getAccountActivities(
  userId: string,
  accountId: string
): Promise<ActivityEvent[]> {
  if (isSupabaseConfigured()) return supabase.getAccountActivities(userId, accountId);
  const { MOCK_ACTIVITIES } = await import("@/lib/mock-data");
  return MOCK_ACTIVITIES[accountId] || [];
}

export async function recalculateUserRisks(userId: string): Promise<Account[]> {
  if (isSupabaseConfigured()) return supabase.recalculateUserRisks(userId);
  return local.recalculateUserRisks(userId);
}

export async function getUserApiKeys(userId: string): Promise<ApiKeys> {
  if (isSupabaseConfigured()) return supabase.getUserApiKeys(userId);
  return local.getUserApiKeys(userId);
}

export async function updateUserApiKeys(userId: string, keys: ApiKeys): Promise<ApiKeys> {
  if (isSupabaseConfigured()) return supabase.updateUserApiKeys(userId, keys);
  return local.updateUserApiKeys(userId, keys);
}

export async function getUserAlertConfig(userId: string): Promise<AlertConfig> {
  if (isSupabaseConfigured()) return supabase.getUserAlertConfig(userId);
  return local.getUserAlertConfig(userId);
}

export async function updateUserAlertConfig(
  userId: string,
  config: Partial<AlertConfig>
): Promise<AlertConfig> {
  if (isSupabaseConfigured()) return supabase.updateUserAlertConfig(userId, config);
  return local.updateUserAlertConfig(userId, config);
}

export async function getEffectiveApiKey(
  userId: string,
  keyName: keyof ApiKeys
): Promise<string | null> {
  if (isSupabaseConfigured()) return supabase.getEffectiveApiKey(userId, keyName);
  return local.getUserApiKeys(userId)[keyName] || process.env.ANTHROPIC_API_KEY || null;
}
