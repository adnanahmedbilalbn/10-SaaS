import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  MOCK_DECK,
  MOCK_INTAKE,
  MOCK_INVESTORS,
  MOCK_NARRATIVE,
  MOCK_QA,
} from "@/lib/mock-data";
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

type ProfileRow = {
  id: string;
  email: string;
  full_name: string;
  company: string;
  is_demo: boolean;
  intake_complete: boolean;
  subscription_tier: SessionUser["subscription_tier"];
  subscription_status: SessionUser["subscription_status"];
  subscription_expires_at: string | null;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  created_at: string;
};

export function profileToSessionUser(profile: ProfileRow, authUser?: User | null): SessionUser {
  return {
    id: profile.id,
    email: profile.email,
    full_name: profile.full_name,
    company: profile.company,
    email_verified: profile.is_demo || Boolean(authUser?.email_confirmed_at),
    subscription_tier: profile.subscription_tier,
    subscription_status: profile.subscription_status,
    subscription_expires_at: profile.subscription_expires_at,
    trial_ends_at: profile.trial_ends_at,
    stripe_customer_id: profile.stripe_customer_id,
    is_demo: profile.is_demo,
    created_at: profile.created_at,
    intake_complete: profile.intake_complete,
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

export async function getCompanyProfile(userId: string): Promise<CompanyProfile> {
  const admin = createAdminClient();
  const [cp, deck, inv] = await Promise.all([
    admin.from("company_profiles").select("*").eq("user_id", userId).maybeSingle(),
    admin.from("decks").select("slides").eq("user_id", userId).maybeSingle(),
    admin.from("investors").select("matches").eq("user_id", userId).maybeSingle(),
  ]);

  return {
    intake: (cp.data?.intake as IntakeAnswers) || null,
    narrative: (cp.data?.narrative as NarrativeSection[]) || [],
    qa: (cp.data?.qa as QAItem[]) || [],
    intake_complete: cp.data?.intake_complete || false,
    investors: (inv.data?.matches as InvestorMatch[]) || [],
    deck: (deck.data?.slides as DeckSlide[]) || [],
  };
}

export async function saveIntake(userId: string, intake: IntakeAnswers): Promise<CompanyProfile> {
  const admin = createAdminClient();
  const now = new Date().toISOString();

  await admin
    .from("company_profiles")
    .upsert({
      user_id: userId,
      intake,
      intake_complete: true,
      updated_at: now,
    });

  await admin
    .from("profiles")
    .update({
      company: intake.company_name,
      intake_complete: true,
    })
    .eq("id", userId);

  return getCompanyProfile(userId);
}

export async function saveNarrative(
  userId: string,
  narrative: NarrativeSection[]
): Promise<CompanyProfile> {
  const admin = createAdminClient();
  await admin
    .from("company_profiles")
    .upsert({
      user_id: userId,
      narrative,
      updated_at: new Date().toISOString(),
    });
  return getCompanyProfile(userId);
}

export async function saveInvestors(
  userId: string,
  investors: InvestorMatch[]
): Promise<CompanyProfile> {
  const admin = createAdminClient();
  await admin
    .from("investors")
    .upsert({
      user_id: userId,
      matches: investors,
      updated_at: new Date().toISOString(),
    });
  return getCompanyProfile(userId);
}

export async function updateInvestorStatus(
  userId: string,
  investorId: string,
  status: OutreachStatus
): Promise<InvestorMatch | null> {
  const profile = await getCompanyProfile(userId);
  const investor = profile.investors.find((i) => i.id === investorId);
  if (!investor) return null;
  investor.outreach_status = status;
  await saveInvestors(userId, profile.investors);
  return investor;
}

export async function updateInvestorEmail(
  userId: string,
  investorId: string,
  email: string,
  generatedEmail?: string
): Promise<InvestorMatch | null> {
  const profile = await getCompanyProfile(userId);
  const investor = profile.investors.find((i) => i.id === investorId);
  if (!investor) return null;
  if (email) investor.email = email;
  if (generatedEmail) investor.generated_email = generatedEmail;
  await saveInvestors(userId, profile.investors);
  return investor;
}

export async function saveDeck(userId: string, deck: DeckSlide[]): Promise<CompanyProfile> {
  const admin = createAdminClient();
  await admin
    .from("decks")
    .upsert({
      user_id: userId,
      slides: deck,
      updated_at: new Date().toISOString(),
    });
  return getCompanyProfile(userId);
}

export async function saveQA(userId: string, qa: QAItem[]): Promise<CompanyProfile> {
  const admin = createAdminClient();
  await admin
    .from("company_profiles")
    .upsert({
      user_id: userId,
      qa,
      updated_at: new Date().toISOString(),
    });
  return getCompanyProfile(userId);
}

export async function getDashboardMetrics(userId: string) {
  const profile = await getCompanyProfile(userId);
  const investors = profile.investors;
  const outreachActive = investors.filter((i) =>
    ["emailed", "responded", "meeting", "active"].includes(i.outreach_status)
  ).length;
  const meetings = investors.filter((i) => i.outreach_status === "meeting").length;
  const avgMatch = investors.length
    ? Math.round(investors.reduce((a, i) => a + i.match_score, 0) / investors.length)
    : 0;

  return {
    intakeComplete: profile.intake_complete,
    narrativeSections: profile.narrative.length,
    investorMatches: investors.length,
    avgMatchScore: avgMatch,
    outreachActive,
    meetingsScheduled: meetings,
    deckSlides: profile.deck.length,
    qaPrepared: profile.qa.length,
  };
}

export async function seedNewUser(_userId: string): Promise<void> {
  // Empty rows created by handle_new_user trigger
}

export async function ensureDemoUser(): Promise<{ email: string; password: string }> {
  const email = process.env.DEMO_USER_EMAIL || "demo@pitchos.ai";
  const password = process.env.DEMO_USER_PASSWORD || "DemoPitchOS2026!";
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  let userId: string;

  if (!existing) {
    const { data: created, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: "Alex Chen", company: "NeuralFlow AI" },
    });
    if (error) throw error;
    if (!created.user) throw new Error("Failed to create demo user");
    userId = created.user.id;
  } else {
    userId = existing.id;
  }

  const now = new Date().toISOString();

  await admin
    .from("profiles")
    .update({
      full_name: "Alex Chen",
      company: "NeuralFlow AI",
      is_demo: true,
      intake_complete: true,
      subscription_tier: "founder",
      subscription_status: "active",
      trial_ends_at: null,
    })
    .eq("id", userId);

  await admin.from("company_profiles").upsert({
    user_id: userId,
    intake: MOCK_INTAKE,
    narrative: MOCK_NARRATIVE,
    qa: MOCK_QA,
    intake_complete: true,
    updated_at: now,
  });

  await admin.from("decks").upsert({
    user_id: userId,
    slides: MOCK_DECK,
    updated_at: now,
  });

  await admin.from("investors").upsert({
    user_id: userId,
    matches: MOCK_INVESTORS,
    updated_at: now,
  });

  return { email, password };
}

export async function getUserApiKeys(userId: string): Promise<ApiKeys> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_api_keys")
    .select("keys")
    .eq("user_id", userId)
    .maybeSingle();
  return (data?.keys as ApiKeys) || {};
}

export async function updateUserApiKeys(userId: string, keys: ApiKeys): Promise<ApiKeys> {
  const existing = await getUserApiKeys(userId);
  const merged = { ...existing, ...keys };
  const admin = createAdminClient();
  await admin
    .from("user_api_keys")
    .upsert({ user_id: userId, keys: merged, updated_at: new Date().toISOString() });
  return merged;
}

export async function getEffectiveApiKey(
  userId: string,
  keyName: keyof ApiKeys
): Promise<string | null> {
  const keys = await getUserApiKeys(userId);
  const envMap: Record<keyof ApiKeys, string | undefined> = {
    anthropic_key: process.env.ANTHROPIC_API_KEY,
    perplexity_key: process.env.PERPLEXITY_API_KEY,
    crunchbase_key: process.env.CRUNCHBASE_API_KEY,
    google_slides_key: process.env.GOOGLE_SLIDES_API_KEY,
    hunter_key: process.env.HUNTER_API_KEY,
    resend_api_key: process.env.RESEND_API_KEY,
    stripe_secret: process.env.STRIPE_SECRET_KEY,
  };
  return keys[keyName] || envMap[keyName] || null;
}
