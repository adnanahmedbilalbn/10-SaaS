import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { MOCK_SUPPLIERS, MOCK_RISK_EVENTS } from "@/lib/mock-data";
import type {
  AlertConfig,
  ApiKeys,
  RiskEvent,
  RiskLevel,
  SessionUser,
  Supplier,
} from "@/types";

const defaultAlertConfig: AlertConfig = {
  risk_score_increase: 10,
  news_events: true,
  weather_radius_km: 100,
  port_congestion: true,
  notify_email: true,
  notify_slack: false,
};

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

function scoreToLevel(score: number): RiskLevel {
  if (score >= 70) return "high";
  if (score >= 40) return "medium";
  return "low";
}

function rowToSupplier(row: Record<string, unknown>): Supplier {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    name: row.name as string,
    country: row.country as string,
    city: row.city as string,
    category: row.category as string,
    spend_percent: Number(row.spend_percent),
    lead_time_weeks: row.lead_time_weeks as number,
    has_alternative: row.has_alternative as boolean,
    criticality: row.criticality as Supplier["criticality"],
    risk_score: row.risk_score as number,
    risk_level: row.risk_level as RiskLevel,
    lat: Number(row.lat),
    lng: Number(row.lng),
    status: row.status as Supplier["status"],
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

function rowToRiskEvent(row: Record<string, unknown>): RiskEvent {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    supplier_id: row.supplier_id as string,
    supplier_name: row.supplier_name as string,
    type: row.type as RiskEvent["type"],
    severity: row.severity as RiskLevel,
    title: row.title as string,
    description: (row.description as string) || "",
    timestamp: (row.event_timestamp as string) || new Date().toISOString(),
  };
}

async function getSuppliersCount(userId: string): Promise<number> {
  const admin = createAdminClient();
  const { count } = await admin
    .from("suppliers")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);
  return count || 0;
}

export function profileToSessionUser(
  profile: ProfileRow,
  authUser?: User | null,
  suppliersCount = 0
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
    suppliers_count: suppliersCount,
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
  const count = await getSuppliersCount(user.id);
  return profileToSessionUser(profile, user, count);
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
  const count = await getSuppliersCount(userId);
  return profileToSessionUser(data as ProfileRow, null, count);
}

export async function seedSuppliersForUser(userId: string): Promise<void> {
  const admin = createAdminClient();
  const { count } = await admin
    .from("suppliers")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  if (count && count > 0) return;

  const suppliers = MOCK_SUPPLIERS.map((s) => ({
    id: `${s.id}-${userId.slice(0, 8)}`,
    user_id: userId,
    name: s.name,
    country: s.country,
    city: s.city,
    category: s.category,
    spend_percent: s.spend_percent,
    lead_time_weeks: s.lead_time_weeks,
    has_alternative: s.has_alternative,
    criticality: s.criticality,
    risk_score: s.risk_score,
    risk_level: s.risk_level,
    lat: s.lat,
    lng: s.lng,
    status: s.status,
  }));

  await admin.from("suppliers").insert(suppliers);

  const events = MOCK_RISK_EVENTS.map((e) => {
    const baseSupplierId = e.supplier_id;
    const supplierId = `${baseSupplierId}-${userId.slice(0, 8)}`;
    return {
      user_id: userId,
      supplier_id: supplierId,
      supplier_name: e.supplier_name,
      type: e.type,
      severity: e.severity,
      title: e.title,
      description: e.description,
      event_timestamp: e.timestamp,
    };
  });

  if (events.length > 0) {
    await admin.from("risk_events").insert(events);
  }
}

export async function ensureDemoUser(): Promise<{ email: string; password: string }> {
  const email = process.env.DEMO_USER_EMAIL || "demo@supplymind.ai";
  const password = process.env.DEMO_USER_PASSWORD || "DemoSupplyMind2026!";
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
      user_metadata: { full_name: "Alex Chen", company: "NovaTech Manufacturing" },
    });
    if (error) throw error;
    if (!created.user) throw new Error("Failed to create demo user");

    await admin
      .from("profiles")
      .update({
        full_name: "Alex Chen",
        company: "NovaTech Manufacturing",
        is_demo: true,
        subscription_tier: "growth",
        subscription_status: "active",
        trial_ends_at: null,
      })
      .eq("id", created.user.id);

    await seedSuppliersForUser(created.user.id);
  } else {
    await admin
      .from("profiles")
      .update({ is_demo: true, subscription_tier: "growth", subscription_status: "active" })
      .eq("id", existing.id);
    await seedSuppliersForUser(existing.id);
  }

  return { email, password };
}

export async function getUserSuppliers(userId: string): Promise<Supplier[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("suppliers")
    .select("*")
    .eq("user_id", userId)
    .order("risk_score", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => rowToSupplier(row));
}

export async function getSupplier(userId: string, supplierId: string): Promise<Supplier | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("suppliers")
    .select("*")
    .eq("user_id", userId)
    .eq("id", supplierId)
    .maybeSingle();
  if (error || !data) return null;
  return rowToSupplier(data);
}

export async function saveSupplier(userId: string, supplier: Supplier): Promise<Supplier> {
  const admin = createAdminClient();
  const row = {
    id: supplier.id,
    user_id: userId,
    name: supplier.name,
    country: supplier.country,
    city: supplier.city,
    category: supplier.category,
    spend_percent: supplier.spend_percent,
    lead_time_weeks: supplier.lead_time_weeks,
    has_alternative: supplier.has_alternative,
    criticality: supplier.criticality,
    risk_score: supplier.risk_score,
    risk_level: supplier.risk_level,
    lat: supplier.lat,
    lng: supplier.lng,
    status: supplier.status,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await admin
    .from("suppliers")
    .upsert(row)
    .select("*")
    .single();
  if (error || !data) throw new Error("Failed to save supplier");
  return rowToSupplier(data);
}

export async function deleteSupplier(userId: string, supplierId: string): Promise<boolean> {
  const admin = createAdminClient();
  const { error } = await admin
    .from("suppliers")
    .delete()
    .eq("user_id", userId)
    .eq("id", supplierId);
  return !error;
}

export async function getUserRiskEvents(userId: string, limit = 50): Promise<RiskEvent[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("risk_events")
    .select("*")
    .eq("user_id", userId)
    .order("event_timestamp", { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data.map((row) => rowToRiskEvent(row));
}

export async function addRiskEvent(userId: string, event: RiskEvent): Promise<void> {
  const admin = createAdminClient();
  await admin.from("risk_events").insert({
    id: event.id.startsWith("evt-") ? undefined : event.id,
    user_id: userId,
    supplier_id: event.supplier_id,
    supplier_name: event.supplier_name,
    type: event.type,
    severity: event.severity,
    title: event.title,
    description: event.description,
    event_timestamp: event.timestamp,
  });
}

export async function getAlertConfig(userId: string): Promise<AlertConfig> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("alert_configs")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return defaultAlertConfig;
  return {
    risk_score_increase: data.risk_score_increase,
    news_events: data.news_events,
    weather_radius_km: data.weather_radius_km,
    port_congestion: data.port_congestion,
    notify_email: data.notify_email,
    notify_slack: data.notify_slack,
  };
}

export async function updateAlertConfig(
  userId: string,
  config: Partial<AlertConfig>
): Promise<AlertConfig> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("alert_configs")
    .update({ ...config, updated_at: new Date().toISOString() })
    .eq("user_id", userId)
    .select("*")
    .single();
  if (!data) return defaultAlertConfig;
  return {
    risk_score_increase: data.risk_score_increase,
    news_events: data.news_events,
    weather_radius_km: data.weather_radius_km,
    port_congestion: data.port_congestion,
    notify_email: data.notify_email,
    notify_slack: data.notify_slack,
  };
}

export async function getDashboardMetrics(userId: string) {
  const suppliers = await getUserSuppliers(userId);
  const highRisk = suppliers.filter((s) => s.risk_level === "high").length;
  const noAlt = suppliers.filter((s) => !s.has_alternative).length;
  const avgScore = suppliers.length
    ? Math.round(suppliers.reduce((a, s) => a + s.risk_score, 0) / suppliers.length)
    : 0;
  const events = await getUserRiskEvents(userId);
  const weekAgo = Date.now() - 7 * 86400000;
  const alertsThisWeek = events.filter((e) => new Date(e.timestamp).getTime() > weekAgo).length;

  return {
    overallRiskScore: avgScore,
    highRiskSuppliers: highRisk,
    alertsThisWeek,
    suppliersWithoutAlternative: noAlt,
    totalSuppliers: suppliers.length,
  };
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
): Promise<string | undefined> {
  const keys = await getUserApiKeys(userId);
  if (keys[keyName]) return keys[keyName];

  const envMap: Record<keyof ApiKeys, string | undefined> = {
    anthropic_key: process.env.ANTHROPIC_API_KEY,
    perplexity_key: process.env.PERPLEXITY_API_KEY,
    newsapi_key: process.env.NEWSAPI_KEY,
    flexport_key: process.env.FLEXPORT_KEY,
    marine_traffic_key: process.env.MARINE_TRAFFIC_KEY,
    slack_webhook_url: process.env.SLACK_WEBHOOK_URL,
    resend_api_key: process.env.RESEND_API_KEY,
    stripe_secret: process.env.STRIPE_SECRET_KEY,
  };
  return envMap[keyName];
}

export async function getMonitoringUsers(): Promise<{ id: string; email: string }[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("profiles")
    .select("id, email, subscription_status, is_demo, trial_ends_at, subscription_expires_at")
    .or("is_demo.eq.true,subscription_status.in.(active,trialing)");

  if (error || !data) return [];

  const now = new Date();
  return data
    .filter((p) => {
      if (p.is_demo) return true;
      if (p.subscription_expires_at && new Date(p.subscription_expires_at) < now) return false;
      if (p.trial_ends_at && new Date(p.trial_ends_at) < now && p.subscription_status === "trialing") {
        return false;
      }
      return true;
    })
    .map((p) => ({ id: p.id as string, email: p.email as string }));
}

export { scoreToLevel };
