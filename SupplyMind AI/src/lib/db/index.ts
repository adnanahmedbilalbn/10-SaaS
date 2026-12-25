import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { AlertConfig, ApiKeys, RiskEvent, SessionUser, Supplier } from "@/types";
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
    const suppliers = await supabase.getUserSuppliers(userId);
    return supabase.profileToSessionUser(profile, null, suppliers.length);
  }
  const user = local.getLocalUser(userId);
  if (!user) return null;
  const { password_hash, api_keys, suppliers, risk_events, alert_config, ...session } = user;
  void password_hash;
  void api_keys;
  void suppliers;
  void risk_events;
  void alert_config;
  return { ...session, suppliers_count: user.suppliers.length };
}

export async function getUserByStripeCustomer(customerId: string): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) {
    const profile = await supabase.getProfileByStripeCustomer(customerId);
    if (!profile) return null;
    const suppliers = await supabase.getUserSuppliers(profile.id);
    return supabase.profileToSessionUser(profile, null, suppliers.length);
  }
  return null;
}

export async function seedNewUser(userId: string): Promise<void> {
  if (isSupabaseConfigured()) return supabase.seedSuppliersForUser(userId);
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

export async function getUserSuppliers(userId: string): Promise<Supplier[]> {
  if (isSupabaseConfigured()) return supabase.getUserSuppliers(userId);
  return local.getUserSuppliers(userId);
}

export async function getSupplier(userId: string, supplierId: string): Promise<Supplier | null> {
  if (isSupabaseConfigured()) return supabase.getSupplier(userId, supplierId);
  return local.getSupplier(userId, supplierId);
}

export async function saveSupplier(userId: string, supplier: Supplier): Promise<Supplier> {
  if (isSupabaseConfigured()) return supabase.saveSupplier(userId, supplier);
  return local.saveSupplier(userId, supplier);
}

export async function deleteSupplier(userId: string, supplierId: string): Promise<boolean> {
  if (isSupabaseConfigured()) return supabase.deleteSupplier(userId, supplierId);
  return local.deleteSupplier(userId, supplierId);
}

export async function getUserRiskEvents(userId: string, limit = 50): Promise<RiskEvent[]> {
  if (isSupabaseConfigured()) return supabase.getUserRiskEvents(userId, limit);
  return local.getUserRiskEvents(userId, limit);
}

export async function addRiskEvent(userId: string, event: RiskEvent): Promise<void> {
  if (isSupabaseConfigured()) return supabase.addRiskEvent(userId, event);
  return local.addRiskEvent(userId, event);
}

export async function getAlertConfig(userId: string): Promise<AlertConfig> {
  if (isSupabaseConfigured()) return supabase.getAlertConfig(userId);
  return local.getAlertConfig(userId);
}

export async function updateAlertConfig(
  userId: string,
  config: Partial<AlertConfig>
): Promise<AlertConfig> {
  if (isSupabaseConfigured()) return supabase.updateAlertConfig(userId, config);
  return local.updateAlertConfig(userId, config);
}

export async function getDashboardMetrics(userId: string) {
  if (isSupabaseConfigured()) return supabase.getDashboardMetrics(userId);
  return local.getDashboardMetrics(userId);
}

export async function getUserApiKeys(userId: string): Promise<ApiKeys> {
  if (isSupabaseConfigured()) return supabase.getUserApiKeys(userId);
  return local.getUserApiKeys(userId) as ApiKeys;
}

export async function updateUserApiKeys(userId: string, keys: ApiKeys): Promise<ApiKeys> {
  if (isSupabaseConfigured()) return supabase.updateUserApiKeys(userId, keys);
  return local.updateUserApiKeys(userId, keys as Record<string, string>) as ApiKeys;
}

export async function getEffectiveApiKey(
  userId: string,
  keyName: keyof ApiKeys
): Promise<string | undefined> {
  if (isSupabaseConfigured()) return supabase.getEffectiveApiKey(userId, keyName);
  return local.getEffectiveApiKey(userId, keyName);
}

export async function getMonitoringUsers(): Promise<{ id: string; email: string }[]> {
  if (isSupabaseConfigured()) return supabase.getMonitoringUsers();
  const user = await getSessionUser();
  return user ? [{ id: user.id, email: user.email }] : [];
}

export function getSupplierRiskSignals(supplier: Supplier) {
  return local.getSupplierRiskSignals(supplier);
}

export function getMockAIAnalysis(supplier: Supplier) {
  return local.getMockAIAnalysis(supplier);
}

export function getMockAlternatives(supplier: Supplier) {
  return local.getMockAlternatives(supplier);
}

export { scoreToLevel } from "@/lib/store/local-db";
