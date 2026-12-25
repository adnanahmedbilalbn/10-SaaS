import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { MOCK_ACCOUNTS, MOCK_ACTIVITIES } from "@/lib/mock-data";
import type {
  Account,
  ActivityEvent,
  AlertConfig,
  ApiKeys,
  RiskLevel,
  SessionUser,
} from "@/types";

const defaultAlertConfig: AlertConfig = {
  new_high_risk: true,
  risk_change_threshold: 20,
  inactive_login_days: 30,
  renewal_risk_threshold: 60,
  slack_enabled: false,
  email_enabled: true,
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

function riskLevelFromScore(score: number): RiskLevel {
  if (score >= 70) return "critical";
  if (score >= 50) return "high";
  if (score >= 35) return "medium";
  if (score >= 20) return "low";
  return "safe";
}

function rowToAccount(row: Record<string, unknown>): Account {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    company: row.company as string,
    mrr: Number(row.mrr),
    plan: row.plan as string,
    health_score: row.health_score as number,
    risk_level: row.risk_level as RiskLevel,
    risk_score: row.risk_score as number,
    days_since_login: row.days_since_login as number,
    open_tickets: row.open_tickets as number,
    trend: row.trend as Account["trend"],
    contract_end_date: (row.contract_end_date as string) || "",
    active_users: row.active_users as number,
    total_users: row.total_users as number,
    last_login: (row.last_login as string) || "",
    features_used: (row.features_used as string[]) || [],
    diagnosis: (row.diagnosis as string[]) || undefined,
    recommended_action: (row.recommended_action as string) || undefined,
  };
}

function rowToActivity(row: Record<string, unknown>): ActivityEvent {
  return {
    id: row.id as string,
    account_id: row.account_id as string,
    type: row.type as ActivityEvent["type"],
    title: row.title as string,
    description: (row.description as string) || "",
    timestamp: (row.event_timestamp as string) || new Date().toISOString(),
  };
}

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

export async function seedAccountsForUser(userId: string): Promise<void> {
  const admin = createAdminClient();
  const { count } = await admin
    .from("accounts")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  if (count && count > 0) return;

  const accounts = MOCK_ACCOUNTS.map((a) => ({
    id: `${a.id}-${userId.slice(0, 8)}`,
    user_id: userId,
    company: a.company,
    mrr: a.mrr,
    plan: a.plan,
    health_score: a.health_score,
    risk_level: a.risk_level,
    risk_score: a.risk_score,
    days_since_login: a.days_since_login,
    open_tickets: a.open_tickets,
    trend: a.trend,
    contract_end_date: a.contract_end_date || null,
    active_users: a.active_users,
    total_users: a.total_users,
    last_login: a.last_login || null,
    features_used: a.features_used,
    diagnosis: a.diagnosis || [],
    recommended_action: a.recommended_action || null,
  }));

  await admin.from("accounts").insert(accounts);

  const activities: {
    account_id: string;
    user_id: string;
    type: ActivityEvent["type"];
    title: string;
    description: string;
    event_timestamp: string;
  }[] = [];

  for (const account of accounts) {
    const baseId = account.id.replace(`-${userId.slice(0, 8)}`, "");
    const mockEvents = MOCK_ACTIVITIES[baseId] || MOCK_ACTIVITIES["acc-001"] || [];
    for (const event of mockEvents) {
      activities.push({
        account_id: account.id,
        user_id: userId,
        type: event.type,
        title: event.title,
        description: event.description,
        event_timestamp: event.timestamp,
      });
    }
  }

  if (activities.length > 0) {
    await admin.from("activity_events").insert(activities);
  }
}

export async function ensureDemoUser(): Promise<{ email: string; password: string }> {
  const email = process.env.DEMO_USER_EMAIL || "demo@churnsight.ai";
  const password = process.env.DEMO_USER_PASSWORD || "DemoChurnSight2026!";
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
      user_metadata: { full_name: "Alex Rivera", company: "ChurnSight Demo" },
    });
    if (error) throw error;
    if (!created.user) throw new Error("Failed to create demo user");

    await admin
      .from("profiles")
      .update({
        full_name: "Alex Rivera",
        company: "ChurnSight Demo",
        is_demo: true,
        subscription_tier: "scale",
        subscription_status: "active",
        trial_ends_at: null,
      })
      .eq("id", created.user.id);

    await seedAccountsForUser(created.user.id);
  } else {
    await admin
      .from("profiles")
      .update({ is_demo: true, subscription_tier: "scale", subscription_status: "active" })
      .eq("id", existing.id);
    await seedAccountsForUser(existing.id);
  }

  return { email, password };
}

export async function getUserAccounts(userId: string): Promise<Account[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("accounts")
    .select("*")
    .eq("user_id", userId)
    .order("risk_score", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => rowToAccount(row));
}

export async function getUserAccount(userId: string, accountId: string): Promise<Account | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("accounts")
    .select("*")
    .eq("user_id", userId)
    .eq("id", accountId)
    .maybeSingle();
  if (error || !data) return null;
  return rowToAccount(data);
}

export async function getAccountActivities(
  userId: string,
  accountId: string
): Promise<ActivityEvent[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("activity_events")
    .select("*")
    .eq("user_id", userId)
    .eq("account_id", accountId)
    .order("event_timestamp", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => rowToActivity(row));
}

export async function recalculateUserRisks(userId: string): Promise<Account[]> {
  const accounts = await getUserAccounts(userId);
  const admin = createAdminClient();

  const updates = accounts.map((account) => {
    const delta = Math.floor(Math.random() * 9) - 4;
    const risk_score = Math.max(5, Math.min(99, account.risk_score + delta));
    const health_score = Math.max(
      5,
      Math.min(99, 100 - risk_score + Math.floor(Math.random() * 6) - 3)
    );
    const trend = delta > 2 ? "down" : delta < -2 ? "up" : account.trend;

    return {
      id: account.id,
      risk_score,
      health_score,
      risk_level: riskLevelFromScore(risk_score),
      trend,
      days_since_login: Math.max(0, account.days_since_login + (delta > 0 ? 1 : 0)),
    };
  });

  for (const update of updates) {
    await admin.from("accounts").update(update).eq("id", update.id).eq("user_id", userId);
  }

  return getUserAccounts(userId);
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

export async function getUserAlertConfig(userId: string): Promise<AlertConfig> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_alert_configs")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return defaultAlertConfig;
  return {
    new_high_risk: data.new_high_risk,
    risk_change_threshold: data.risk_change_threshold,
    inactive_login_days: data.inactive_login_days,
    renewal_risk_threshold: data.renewal_risk_threshold,
    slack_enabled: data.slack_enabled,
    email_enabled: data.email_enabled,
  };
}

export async function updateUserAlertConfig(
  userId: string,
  config: Partial<AlertConfig>
): Promise<AlertConfig> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_alert_configs")
    .update({ ...config, updated_at: new Date().toISOString() })
    .eq("user_id", userId)
    .select("*")
    .single();
  if (!data) return defaultAlertConfig;
  return {
    new_high_risk: data.new_high_risk,
    risk_change_threshold: data.risk_change_threshold,
    inactive_login_days: data.inactive_login_days,
    renewal_risk_threshold: data.renewal_risk_threshold,
    slack_enabled: data.slack_enabled,
    email_enabled: data.email_enabled,
  };
}

export async function getEffectiveApiKey(
  userId: string,
  keyName: keyof ApiKeys
): Promise<string | null> {
  const keys = await getUserApiKeys(userId);
  return keys[keyName] || process.env.ANTHROPIC_API_KEY || null;
}
