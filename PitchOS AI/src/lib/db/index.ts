import { isSupabaseConfigured } from "@/lib/supabase/config";
import type {
  ApiKeys,
  CompanyProfile,
  DeckSlide,
  IntakeAnswers,
  InvestorMatch,
  NarrativeSection,
  OutreachStatus,
  QAItem,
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
    return profile ? supabase.profileToSessionUser(profile) : null;
  }
  const user = local.getLocalUser(userId);
  if (!user) return null;
  const { password_hash, api_keys, profile, ...session } = user;
  void password_hash;
  void api_keys;
  void profile;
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
  if (isSupabaseConfigured()) return supabase.seedNewUser(userId);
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

export async function getCompanyProfile(userId: string): Promise<CompanyProfile> {
  if (isSupabaseConfigured()) return supabase.getCompanyProfile(userId);
  return local.getCompanyProfile(userId);
}

export async function saveIntake(userId: string, intake: IntakeAnswers): Promise<CompanyProfile> {
  if (isSupabaseConfigured()) return supabase.saveIntake(userId, intake);
  return local.saveIntake(userId, intake);
}

export async function saveNarrative(
  userId: string,
  narrative: NarrativeSection[]
): Promise<CompanyProfile> {
  if (isSupabaseConfigured()) return supabase.saveNarrative(userId, narrative);
  return local.saveNarrative(userId, narrative);
}

export async function saveInvestors(
  userId: string,
  investors: InvestorMatch[]
): Promise<CompanyProfile> {
  if (isSupabaseConfigured()) return supabase.saveInvestors(userId, investors);
  return local.saveInvestors(userId, investors);
}

export async function updateInvestorStatus(
  userId: string,
  investorId: string,
  status: OutreachStatus
): Promise<InvestorMatch | null> {
  if (isSupabaseConfigured()) return supabase.updateInvestorStatus(userId, investorId, status);
  return local.updateInvestorStatus(userId, investorId, status);
}

export async function updateInvestorEmail(
  userId: string,
  investorId: string,
  email: string,
  generatedEmail?: string
): Promise<InvestorMatch | null> {
  if (isSupabaseConfigured()) return supabase.updateInvestorEmail(userId, investorId, email, generatedEmail);
  return local.updateInvestorEmail(userId, investorId, email, generatedEmail);
}

export async function saveDeck(userId: string, deck: DeckSlide[]): Promise<CompanyProfile> {
  if (isSupabaseConfigured()) return supabase.saveDeck(userId, deck);
  return local.saveDeck(userId, deck);
}

export async function saveQA(userId: string, qa: QAItem[]): Promise<CompanyProfile> {
  if (isSupabaseConfigured()) return supabase.saveQA(userId, qa);
  return local.saveQA(userId, qa);
}

export async function getDashboardMetrics(userId: string) {
  if (isSupabaseConfigured()) return supabase.getDashboardMetrics(userId);
  return local.getDashboardMetrics(userId);
}

export function generateMockInvestors(intake: IntakeAnswers): InvestorMatch[] {
  return local.generateMockInvestors(intake);
}

export function generateMockNarrative(intake: IntakeAnswers): NarrativeSection[] {
  return local.generateMockNarrative(intake);
}

export function generateMockDeck(narrative: NarrativeSection[]): DeckSlide[] {
  return local.generateMockDeck(narrative);
}

export function generateMockQA(intake: IntakeAnswers): QAItem[] {
  return local.generateMockQA(intake);
}
