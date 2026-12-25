import type {
  SessionUser,
  Supplier,
  RiskEvent,
  AlertConfig,
  RiskLevel,
  AIAnalysis,
  AlternativeSupplier,
} from "@/types";
import { MOCK_USER, MOCK_SUPPLIERS, MOCK_RISK_EVENTS, MOCK_BRIEFING } from "@/lib/mock-data";

export { MOCK_BRIEFING };

type StoredUser = SessionUser & {
  password_hash?: string;
  api_keys: Record<string, string>;
  suppliers: Supplier[];
  risk_events: RiskEvent[];
  alert_config: AlertConfig;
};

declare const globalThis: {
  __sm_users?: Map<string, StoredUser>;
  __sm_emailIndex?: Map<string, string>;
  __sm_suppliersIndex?: Map<string, Supplier>;
} & typeof global;

const users: Map<string, StoredUser> =
  globalThis.__sm_users ?? (globalThis.__sm_users = new Map());
const emailIndex: Map<string, string> =
  globalThis.__sm_emailIndex ?? (globalThis.__sm_emailIndex = new Map());
const suppliersIndex: Map<string, Supplier> =
  globalThis.__sm_suppliersIndex ?? (globalThis.__sm_suppliersIndex = new Map());

function hashPassword(password: string): string {
  const crypto = require("crypto") as typeof import("crypto");
  return crypto.createHash("sha256").update(password + "sm-salt").digest("hex");
}

function stripSensitive(user: StoredUser): SessionUser {
  const { password_hash: _, api_keys: __, suppliers, risk_events: ___, alert_config: ____, ...session } = user;
  return { ...session, suppliers_count: suppliers.length };
}

function scoreToLevel(score: number): RiskLevel {
  if (score >= 70) return "high";
  if (score >= 40) return "medium";
  return "low";
}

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
    suppliers_count: 0,
    password_hash: hashPassword(password),
    api_keys: {},
    suppliers: [],
    risk_events: [],
    alert_config: {
      risk_score_increase: 10,
      news_events: true,
      weather_radius_km: 100,
      port_congestion: true,
      notify_email: true,
      notify_slack: false,
    },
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

export function getUserApiKeys(userId: string): Record<string, string> {
  return users.get(userId)?.api_keys || {};
}

export function updateUserApiKeys(userId: string, keys: Record<string, string>): Record<string, string> {
  const user = users.get(userId);
  if (!user) return {};
  user.api_keys = { ...user.api_keys, ...keys };
  users.set(userId, user);
  return user.api_keys;
}

export function getEffectiveApiKey(userId: string, key: string): string | undefined {
  const userKeys = getUserApiKeys(userId);
  if (userKeys[key]) return userKeys[key];

  const envMap: Record<string, string | undefined> = {
    anthropic_key: process.env.ANTHROPIC_API_KEY,
    perplexity_key: process.env.PERPLEXITY_API_KEY,
    newsapi_key: process.env.NEWSAPI_KEY,
    slack_webhook_url: process.env.SLACK_WEBHOOK_URL,
    resend_api_key: process.env.RESEND_API_KEY,
    stripe_secret: process.env.STRIPE_SECRET_KEY,
  };
  return envMap[key];
}

export function getUserSuppliers(userId: string): Supplier[] {
  return users.get(userId)?.suppliers || [];
}

export function getSupplier(userId: string, supplierId: string): Supplier | null {
  const supplier = suppliersIndex.get(supplierId);
  if (!supplier || supplier.user_id !== userId) return null;
  return supplier;
}

export function saveSupplier(userId: string, supplier: Supplier): Supplier {
  const user = users.get(userId);
  if (!user) throw new Error("User not found");

  const existing = user.suppliers.findIndex((s) => s.id === supplier.id);
  if (existing >= 0) {
    user.suppliers[existing] = supplier;
  } else {
    user.suppliers.push(supplier);
  }

  suppliersIndex.set(supplier.id, supplier);
  users.set(userId, user);
  return supplier;
}

export function deleteSupplier(userId: string, supplierId: string): boolean {
  const user = users.get(userId);
  if (!user) return false;
  const idx = user.suppliers.findIndex((s) => s.id === supplierId);
  if (idx < 0) return false;
  user.suppliers.splice(idx, 1);
  suppliersIndex.delete(supplierId);
  users.set(userId, user);
  return true;
}

export function getUserRiskEvents(userId: string, limit = 50): RiskEvent[] {
  const user = users.get(userId);
  if (!user) return [];
  return user.risk_events.slice(0, limit);
}

export function addRiskEvent(userId: string, event: RiskEvent): void {
  const user = users.get(userId);
  if (!user) return;
  user.risk_events.unshift(event);
  if (user.risk_events.length > 200) user.risk_events.pop();
  users.set(userId, user);
}

export function getAlertConfig(userId: string): AlertConfig {
  return users.get(userId)?.alert_config || {
    risk_score_increase: 10,
    news_events: true,
    weather_radius_km: 100,
    port_congestion: true,
    notify_email: true,
    notify_slack: false,
  };
}

export function updateAlertConfig(userId: string, config: Partial<AlertConfig>): AlertConfig {
  const user = users.get(userId);
  if (!user) throw new Error("User not found");
  user.alert_config = { ...user.alert_config, ...config };
  users.set(userId, user);
  return user.alert_config;
}

export function getDashboardMetrics(userId: string) {
  const suppliers = getUserSuppliers(userId);
  const highRisk = suppliers.filter((s) => s.risk_level === "high").length;
  const noAlt = suppliers.filter((s) => !s.has_alternative).length;
  const avgScore = suppliers.length
    ? Math.round(suppliers.reduce((a, s) => a + s.risk_score, 0) / suppliers.length)
    : 0;
  const events = getUserRiskEvents(userId);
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

export function createDemoUser(): SessionUser {
  const demo: StoredUser = {
    ...MOCK_USER,
    password_hash: undefined,
    api_keys: {},
    suppliers: MOCK_SUPPLIERS.map((s) => ({ ...s, user_id: MOCK_USER.id })),
    risk_events: MOCK_RISK_EVENTS.map((e) => ({ ...e, user_id: MOCK_USER.id })),
    alert_config: {
      risk_score_increase: 10,
      news_events: true,
      weather_radius_km: 100,
      port_congestion: true,
      notify_email: true,
      notify_slack: true,
    },
  };

  users.set(demo.id, demo);
  emailIndex.set(demo.email, demo.id);
  MOCK_SUPPLIERS.forEach((s) => suppliersIndex.set(s.id, { ...s, user_id: demo.id }));
  return stripSensitive(demo);
}

export function getSupplierRiskSignals(supplier: Supplier) {
  return {
    geopolitical: [
      { title: "Trade policy uncertainty", detail: `Recent policy shifts affecting ${supplier.country} exports`, severity: supplier.risk_level, date: "2026-06-20" },
      { title: "Regional tensions", detail: "Cross-strait relations impacting semiconductor supply routes", severity: supplier.risk_level === "high" ? "high" : "medium" as RiskLevel, date: "2026-06-19" },
    ],
    weather: [
      { title: "Typhoon season alert", detail: `Active weather monitoring within 200km of ${supplier.city}`, severity: "medium" as RiskLevel, date: "2026-06-20" },
    ],
    financial: [
      { title: "Credit rating stable", detail: "No significant financial distress signals detected", severity: "low" as RiskLevel, date: "2026-06-18" },
    ],
    logistics: [
      { title: "Port congestion index elevated", detail: "Shanghai port operating at 87% capacity", severity: supplier.risk_level === "high" ? "high" : "medium" as RiskLevel, date: "2026-06-20" },
    ],
  };
}

export function getMockAIAnalysis(supplier: Supplier): AIAnalysis {
  return {
    overall: supplier.risk_level,
    reasoning: `${supplier.name} in ${supplier.country} shows ${supplier.risk_level} risk due to combined geopolitical and logistics factors. Current monitoring indicates elevated disruption probability.`,
    critical_factor: supplier.risk_level === "high" ? "Geopolitical tension + port congestion" : "Weather season + lead time dependency",
    disruption_30d: supplier.risk_level === "high" ? "35-45%" : supplier.risk_level === "medium" ? "15-25%" : "5-10%",
    disruption_60d: supplier.risk_level === "high" ? "50-65%" : supplier.risk_level === "medium" ? "25-35%" : "10-15%",
    disruption_90d: supplier.risk_level === "high" ? "60-75%" : supplier.risk_level === "medium" ? "30-40%" : "12-20%",
    mitigations: [
      `Increase safety stock for ${supplier.category} by 20%`,
      "Qualify backup supplier in Vietnam or Malaysia",
      "Negotiate force majeure clauses in current contract",
      "Diversify shipping routes away from congested ports",
    ],
    alternative_criteria: `${supplier.category} manufacturers in Southeast Asia with ISO 9001, similar lead times under ${supplier.lead_time_weeks + 2} weeks, and lower geopolitical exposure`,
  };
}

export function getMockAlternatives(supplier: Supplier): AlternativeSupplier[] {
  return [
    {
      name: "Pacific Components Ltd",
      country: "Vietnam",
      lead_time_weeks: supplier.lead_time_weeks + 1,
      capabilities: [supplier.category, "Custom assembly", "Quality testing"],
      relevance: `Similar ${supplier.category} capabilities with 15% lower geopolitical risk index`,
      certifications: ["ISO 9001", "ISO 14001", "IATF 16949"],
    },
    {
      name: "Straits Manufacturing Co",
      country: "Malaysia",
      lead_time_weeks: supplier.lead_time_weeks + 2,
      capabilities: [supplier.category, "JIT delivery", "R&D support"],
      relevance: "Established supplier to Fortune 500 with proven track record in region",
      certifications: ["ISO 9001", "AS9100"],
    },
    {
      name: "Nordic Supply Partners",
      country: "Thailand",
      lead_time_weeks: supplier.lead_time_weeks,
      capabilities: [supplier.category, "Volume scaling", "Dual sourcing"],
      relevance: "Thailand BOI incentives reduce total landed cost by ~8%",
      certifications: ["ISO 9001", "ISO 45001"],
    },
  ];
}

export { scoreToLevel };
