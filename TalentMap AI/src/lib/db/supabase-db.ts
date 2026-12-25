import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  MOCK_ANALYTICS,
  MOCK_CANDIDATES,
  MOCK_OUTREACH,
  MOCK_SEARCHES,
  generateOutreachEmail,
} from "@/lib/mock-data";
import type {
  AnalyticsData,
  ApiKeys,
  Candidate,
  DashboardMetrics,
  OutreachEvent,
  SearchProfile,
  SessionUser,
} from "@/types";

type ProfileRow = {
  id: string;
  email: string;
  full_name: string;
  company: string;
  is_demo: boolean;
  subscription_tier: SessionUser["subscription_tier"];
  subscription_status: SessionUser["subscription_status"];
  subscription_expires_at: string | null;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  created_at: string;
};

function rowToSearch(row: Record<string, unknown>): SearchProfile {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    title: row.title as string,
    seniority: row.seniority as SearchProfile["seniority"],
    skills_required: (row.skills_required as string[]) || [],
    skills_nice: (row.skills_nice as string[]) || [],
    years_min: row.years_min as number,
    years_max: row.years_max as number,
    company_types: (row.company_types as SearchProfile["company_types"]) || [],
    industries: (row.industries as string[]) || [],
    target_companies: (row.target_companies as string[]) || [],
    academic_required: row.academic_required as boolean,
    source_github: row.source_github as boolean,
    source_linkedin: row.source_linkedin as boolean,
    source_academic: row.source_academic as boolean,
    status: row.status as SearchProfile["status"],
    created_at: row.created_at as string,
    candidate_count: row.candidate_count as number,
  };
}

function rowToCandidate(row: Record<string, unknown>): Candidate {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    search_id: row.search_id as string,
    name: row.name as string,
    photo_url: (row.photo_url as string) || undefined,
    current_role: row.current_role as string,
    company: row.company as string,
    location: row.location as string,
    match_score: row.match_score as number,
    match_explanation: row.match_explanation as string,
    source: row.source as Candidate["source"],
    signal_bullets: (row.signal_bullets as string[]) || [],
    email: (row.email as string) || undefined,
    linkedin_url: (row.linkedin_url as string) || undefined,
    github_url: (row.github_url as string) || undefined,
    status: row.status as Candidate["status"],
    skills: (row.skills as string[]) || [],
    created_at: row.created_at as string,
    github_data: (row.github_data as Candidate["github_data"]) || undefined,
    linkedin_data: (row.linkedin_data as Candidate["linkedin_data"]) || undefined,
    research_data: (row.research_data as Candidate["research_data"]) || undefined,
    ai_assessment: (row.ai_assessment as Candidate["ai_assessment"]) || undefined,
    outreach_email: (row.outreach_email as string) || undefined,
    outreach_sent_at: (row.outreach_sent_at as string) || undefined,
  };
}

function rowToOutreach(row: Record<string, unknown>): OutreachEvent {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    candidate_id: row.candidate_id as string,
    search_id: row.search_id as string,
    subject: row.subject as string,
    body: row.body as string,
    sent_at: row.sent_at as string,
    opened: row.opened as boolean,
    replied: row.replied as boolean,
    reply_at: (row.reply_at as string) || undefined,
    personalization_type: row.personalization_type as string,
  };
}

export function profileToSessionUser(
  profile: ProfileRow,
  authUser?: User | null,
  searchesCount = 0
): SessionUser {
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
    searches_count: searchesCount,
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

async function getSearchesCount(userId: string): Promise<number> {
  const admin = createAdminClient();
  const { count } = await admin
    .from("searches")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);
  return count || 0;
}

export async function getSessionUserFromAuth(): Promise<SessionUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const profile = await getProfileById(user.id);
  if (!profile) return null;
  const searchesCount = await getSearchesCount(user.id);
  return profileToSessionUser(profile, user, searchesCount);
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
  const searchesCount = await getSearchesCount(userId);
  return profileToSessionUser(data as ProfileRow, null, searchesCount);
}

export async function seedDataForUser(userId: string): Promise<void> {
  const admin = createAdminClient();
  const suffix = userId.slice(0, 8);

  const { count } = await admin
    .from("searches")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  if (count && count > 0) return;

  const idMap = new Map<string, string>();

  const searches = MOCK_SEARCHES.map((s) => {
    const id = `${s.id}-${suffix}`;
    idMap.set(s.id, id);
    return {
      id,
      user_id: userId,
      title: s.title,
      seniority: s.seniority,
      skills_required: s.skills_required,
      skills_nice: s.skills_nice,
      years_min: s.years_min,
      years_max: s.years_max,
      company_types: s.company_types,
      industries: s.industries,
      target_companies: s.target_companies,
      academic_required: s.academic_required,
      source_github: s.source_github,
      source_linkedin: s.source_linkedin,
      source_academic: s.source_academic,
      status: s.status,
      candidate_count: s.candidate_count,
      created_at: s.created_at,
    };
  });

  await admin.from("searches").insert(searches);

  const candidates = MOCK_CANDIDATES.map((c) => ({
    id: `${c.id}-${suffix}`,
    user_id: userId,
    search_id: idMap.get(c.search_id) || c.search_id,
    name: c.name,
    photo_url: c.photo_url || null,
    current_role: c.current_role,
    company: c.company,
    location: c.location,
    match_score: c.match_score,
    match_explanation: c.match_explanation,
    source: c.source,
    signal_bullets: c.signal_bullets,
    email: c.email || null,
    linkedin_url: c.linkedin_url || null,
    github_url: c.github_url || null,
    status: c.status,
    skills: c.skills,
    github_data: c.github_data || null,
    linkedin_data: c.linkedin_data || null,
    research_data: c.research_data || null,
    ai_assessment: c.ai_assessment || null,
    outreach_email: c.outreach_email || null,
    outreach_sent_at: c.outreach_sent_at || null,
    created_at: c.created_at,
  }));

  await admin.from("candidates").insert(candidates);

  const candidateIdMap = new Map(
    MOCK_CANDIDATES.map((c) => [c.id, `${c.id}-${suffix}`])
  );

  const outreach = MOCK_OUTREACH.map((o) => ({
    id: `${o.id}-${suffix}`,
    user_id: userId,
    candidate_id: candidateIdMap.get(o.candidate_id) || o.candidate_id,
    search_id: idMap.get(o.search_id) || o.search_id,
    subject: o.subject,
    body: o.body,
    sent_at: o.sent_at,
    opened: o.opened,
    replied: o.replied,
    reply_at: o.reply_at || null,
    personalization_type: o.personalization_type,
    metadata: {},
  }));

  if (outreach.length > 0) {
    await admin.from("outreach_events").insert(outreach);
  }
}

export async function ensureDemoUser(): Promise<{ email: string; password: string }> {
  const email = process.env.DEMO_USER_EMAIL || "demo@talentmap.ai";
  const password = process.env.DEMO_USER_PASSWORD || "DemoTalentMap2026!";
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
      user_metadata: { full_name: "Sarah Chen", company: "Nexus Labs" },
    });
    if (error) throw error;
    if (!created.user) throw new Error("Failed to create demo user");

    await admin
      .from("profiles")
      .update({
        full_name: "Sarah Chen",
        company: "Nexus Labs",
        is_demo: true,
        subscription_tier: "team",
        subscription_status: "active",
        trial_ends_at: null,
      })
      .eq("id", created.user.id);

    await seedDataForUser(created.user.id);
  } else {
    await admin
      .from("profiles")
      .update({ is_demo: true, subscription_tier: "team", subscription_status: "active" })
      .eq("id", existing.id);
    await seedDataForUser(existing.id);
  }

  return { email, password };
}

export async function getUserSearches(userId: string): Promise<SearchProfile[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("searches")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => rowToSearch(row));
}

export async function getSearch(userId: string, searchId: string): Promise<SearchProfile | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("searches")
    .select("*")
    .eq("user_id", userId)
    .eq("id", searchId)
    .maybeSingle();
  if (error || !data) return null;
  return rowToSearch(data);
}

export async function createSearch(
  userId: string,
  profile: Omit<SearchProfile, "id" | "user_id" | "created_at" | "candidate_count" | "status">
): Promise<SearchProfile> {
  const admin = createAdminClient();
  const search: SearchProfile = {
    ...profile,
    id: `search-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    user_id: userId,
    status: "sourcing",
    created_at: new Date().toISOString(),
    candidate_count: 0,
  };

  await admin.from("searches").insert({
    id: search.id,
    user_id: search.user_id,
    title: search.title,
    seniority: search.seniority,
    skills_required: search.skills_required,
    skills_nice: search.skills_nice,
    years_min: search.years_min,
    years_max: search.years_max,
    company_types: search.company_types,
    industries: search.industries,
    target_companies: search.target_companies,
    academic_required: search.academic_required,
    source_github: search.source_github,
    source_linkedin: search.source_linkedin,
    source_academic: search.source_academic,
    status: search.status,
    candidate_count: search.candidate_count,
    created_at: search.created_at,
  });

  return search;
}

export async function getUserCandidates(userId: string, searchId?: string): Promise<Candidate[]> {
  const admin = createAdminClient();
  let query = admin.from("candidates").select("*").eq("user_id", userId).order("created_at", {
    ascending: false,
  });
  if (searchId) query = query.eq("search_id", searchId);
  const { data, error } = await query;
  if (error || !data) return [];
  return data.map((row) => rowToCandidate(row));
}

export async function getCandidate(userId: string, candidateId: string): Promise<Candidate | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("candidates")
    .select("*")
    .eq("user_id", userId)
    .eq("id", candidateId)
    .maybeSingle();
  if (error || !data) return null;
  return rowToCandidate(data);
}

export async function updateCandidate(
  userId: string,
  candidateId: string,
  updates: Partial<Candidate>
): Promise<Candidate | null> {
  const admin = createAdminClient();
  const dbUpdates: Record<string, unknown> = { ...updates };
  delete dbUpdates.id;
  delete dbUpdates.user_id;

  const { data, error } = await admin
    .from("candidates")
    .update(dbUpdates)
    .eq("user_id", userId)
    .eq("id", candidateId)
    .select("*")
    .single();
  if (error || !data) return null;
  return rowToCandidate(data);
}

export async function getUserOutreach(userId: string): Promise<OutreachEvent[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("outreach_events")
    .select("*")
    .eq("user_id", userId)
    .order("sent_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => rowToOutreach(row));
}

export async function createOutreachEvent(
  userId: string,
  event: Omit<OutreachEvent, "id">
): Promise<OutreachEvent> {
  const admin = createAdminClient();
  const outreach: OutreachEvent = {
    ...event,
    id: `out-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };

  await admin.from("outreach_events").insert({
    id: outreach.id,
    user_id: userId,
    candidate_id: outreach.candidate_id,
    search_id: outreach.search_id,
    subject: outreach.subject,
    body: outreach.body,
    sent_at: outreach.sent_at,
    opened: outreach.opened,
    replied: outreach.replied,
    reply_at: outreach.reply_at || null,
    personalization_type: outreach.personalization_type,
    metadata: {},
  });

  return outreach;
}

export async function getAnalytics(userId: string): Promise<AnalyticsData> {
  const profile = await getProfileById(userId);
  if (profile?.is_demo) return MOCK_ANALYTICS;

  const outreach = await getUserOutreach(userId);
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

export async function getDashboardMetrics(userId: string): Promise<DashboardMetrics> {
  const searches = await getUserSearches(userId);
  const candidates = await getUserCandidates(userId);
  const analytics = await getAnalytics(userId);

  return {
    activeSearches: searches.filter((s) => s.status === "active" || s.status === "sourcing").length,
    totalCandidates: candidates.length,
    replyRate: analytics.reply_rate,
    pendingOutreach: candidates.filter((c) => c.status === "reviewed" || c.status === "sourced").length,
  };
}

export async function generateCandidateOutreach(userId: string, candidateId: string): Promise<string> {
  const candidate = await getCandidate(userId, candidateId);
  if (!candidate) return "";
  const search = await getSearch(userId, candidate.search_id);
  const profile = await getProfileById(userId);
  const company = profile?.company || "our company";
  const role = search?.title || "open role";
  return generateOutreachEmail(candidate, role, company);
}

export async function getUserApiKeys(userId: string): Promise<ApiKeys> {
  const admin = createAdminClient();
  const { data } = await admin.from("user_api_keys").select("keys").eq("user_id", userId).maybeSingle();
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
  if (keys[keyName]) return keys[keyName]!;

  const envMap: Record<keyof ApiKeys, string | undefined> = {
    anthropic_key: process.env.ANTHROPIC_API_KEY,
    proxycurl_key: process.env.PROXYCURL_API_KEY,
    github_token: process.env.GITHUB_TOKEN,
    hunter_io_key: process.env.HUNTER_IO_API_KEY,
    perplexity_key: process.env.PERPLEXITY_API_KEY,
    resend_api_key: process.env.RESEND_API_KEY,
    clearbit_key: process.env.CLEARBIT_KEY,
    crunchbase_key: process.env.CRUNCHBASE_KEY,
  };
  return envMap[keyName] || null;
}
