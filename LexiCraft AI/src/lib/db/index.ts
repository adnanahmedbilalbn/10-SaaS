import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { ApiKeys, LegalDocument, SessionUser } from "@/types";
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
  const { password_hash, api_keys, documents, ...session } = user;
  void password_hash;
  void api_keys;
  void documents;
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
  if (isSupabaseConfigured()) return supabase.seedDocumentsForUser(userId);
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

export async function getUserDocuments(userId: string): Promise<LegalDocument[]> {
  if (isSupabaseConfigured()) return supabase.getUserDocuments(userId);
  return local.getUserDocuments(userId);
}

export async function getUserDocument(
  userId: string,
  documentId: string
): Promise<LegalDocument | null> {
  if (isSupabaseConfigured()) return supabase.getUserDocument(userId, documentId);
  return local.getUserDocument(userId, documentId);
}

export async function saveDocument(userId: string, doc: LegalDocument): Promise<LegalDocument> {
  if (isSupabaseConfigured()) return supabase.saveDocument(userId, doc);
  return local.saveDocument(userId, doc);
}

export async function updateDocument(
  userId: string,
  documentId: string,
  updates: Partial<LegalDocument>
): Promise<LegalDocument | null> {
  if (isSupabaseConfigured()) return supabase.updateDocument(userId, documentId, updates);
  return local.updateDocument(userId, documentId, updates);
}

export async function deleteDocument(userId: string, documentId: string): Promise<boolean> {
  if (isSupabaseConfigured()) return supabase.deleteDocument(userId, documentId);
  return local.deleteDocument(userId, documentId);
}

export async function duplicateDocument(
  userId: string,
  documentId: string
): Promise<LegalDocument | null> {
  if (isSupabaseConfigured()) return supabase.duplicateDocument(userId, documentId);
  return local.duplicateDocument(userId, documentId);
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
