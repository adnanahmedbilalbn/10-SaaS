import type {
  SessionUser,
  IntakeAnswers,
  NarrativeSection,
  InvestorMatch,
  DeckSlide,
  QAItem,
  CompanyProfile,
  OutreachStatus,
  ApiKeys,
} from "@/types";
import {
  MOCK_USER,
  MOCK_INTAKE,
  MOCK_NARRATIVE,
  MOCK_INVESTORS,
  MOCK_DECK,
  MOCK_QA,
} from "@/lib/mock-data";

type StoredUser = SessionUser & {
  password_hash?: string;
  api_keys: ApiKeys;
  profile: CompanyProfile;
};

declare const globalThis: {
  __pos_users?: Map<string, StoredUser>;
  __pos_emailIndex?: Map<string, string>;
} & typeof global;

const users: Map<string, StoredUser> =
  globalThis.__pos_users ?? (globalThis.__pos_users = new Map());
const emailIndex: Map<string, string> =
  globalThis.__pos_emailIndex ?? (globalThis.__pos_emailIndex = new Map());

function hashPassword(password: string): string {
  const crypto = require("crypto") as typeof import("crypto");
  return crypto.createHash("sha256").update(password + "pos-salt").digest("hex");
}

function stripSensitive(user: StoredUser): SessionUser {
  const { password_hash: _, api_keys: __, profile: ___, ...session } = user;
  return { ...session, intake_complete: user.profile.intake_complete };
}

function emptyProfile(): CompanyProfile {
  return {
    intake: null,
    narrative: [],
    investors: [],
    deck: [],
    qa: [],
    intake_complete: false,
  };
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
    intake_complete: false,
    password_hash: hashPassword(password),
    api_keys: {},
    profile: emptyProfile(),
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

export function getEffectiveApiKey(userId: string, key: keyof ApiKeys): string | undefined {
  const userKeys = getUserApiKeys(userId);
  if (userKeys[key]) return userKeys[key];

  const envMap: Record<string, string | undefined> = {
    anthropic_key: process.env.ANTHROPIC_API_KEY,
    perplexity_key: process.env.PERPLEXITY_API_KEY,
    crunchbase_key: process.env.CRUNCHBASE_API_KEY,
    google_slides_key: process.env.GOOGLE_SLIDES_API_KEY,
    hunter_key: process.env.HUNTER_API_KEY,
    resend_api_key: process.env.RESEND_API_KEY,
    stripe_secret: process.env.STRIPE_SECRET_KEY,
  };
  return envMap[key];
}

export function getCompanyProfile(userId: string): CompanyProfile {
  return users.get(userId)?.profile || emptyProfile();
}

export function saveIntake(userId: string, intake: IntakeAnswers): CompanyProfile {
  const user = users.get(userId);
  if (!user) throw new Error("User not found");
  user.profile.intake = intake;
  user.profile.intake_complete = true;
  user.company = intake.company_name;
  user.intake_complete = true;
  users.set(userId, user);
  return user.profile;
}

export function saveNarrative(userId: string, narrative: NarrativeSection[]): CompanyProfile {
  const user = users.get(userId);
  if (!user) throw new Error("User not found");
  user.profile.narrative = narrative;
  users.set(userId, user);
  return user.profile;
}

export function saveInvestors(userId: string, investors: InvestorMatch[]): CompanyProfile {
  const user = users.get(userId);
  if (!user) throw new Error("User not found");
  user.profile.investors = investors;
  users.set(userId, user);
  return user.profile;
}

export function updateInvestorStatus(
  userId: string,
  investorId: string,
  status: OutreachStatus
): InvestorMatch | null {
  const user = users.get(userId);
  if (!user) return null;
  const investor = user.profile.investors.find((i) => i.id === investorId);
  if (!investor) return null;
  investor.outreach_status = status;
  users.set(userId, user);
  return investor;
}

export function updateInvestorEmail(
  userId: string,
  investorId: string,
  email: string,
  generatedEmail?: string
): InvestorMatch | null {
  const user = users.get(userId);
  if (!user) return null;
  const investor = user.profile.investors.find((i) => i.id === investorId);
  if (!investor) return null;
  if (email) investor.email = email;
  if (generatedEmail) investor.generated_email = generatedEmail;
  users.set(userId, user);
  return investor;
}

export function saveDeck(userId: string, deck: DeckSlide[]): CompanyProfile {
  const user = users.get(userId);
  if (!user) throw new Error("User not found");
  user.profile.deck = deck;
  users.set(userId, user);
  return user.profile;
}

export function saveQA(userId: string, qa: QAItem[]): CompanyProfile {
  const user = users.get(userId);
  if (!user) throw new Error("User not found");
  user.profile.qa = qa;
  users.set(userId, user);
  return user.profile;
}

export function getDashboardMetrics(userId: string) {
  const profile = getCompanyProfile(userId);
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

export function createDemoUser(): SessionUser {
  const demo: StoredUser = {
    ...MOCK_USER,
    password_hash: undefined,
    api_keys: {},
    profile: {
      intake: MOCK_INTAKE,
      narrative: MOCK_NARRATIVE,
      investors: MOCK_INVESTORS,
      deck: MOCK_DECK,
      qa: MOCK_QA,
      intake_complete: true,
    },
  };

  users.set(demo.id, demo);
  emailIndex.set(demo.email, demo.id);
  return stripSensitive(demo);
}

export function generateMockInvestors(intake: IntakeAnswers): InvestorMatch[] {
  const base = MOCK_INVESTORS.map((inv) => ({
    ...inv,
    id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    outreach_status: "not_contacted" as OutreachStatus,
    generated_email: undefined,
  }));

  const stageBonus = intake.stage === "pre-seed" ? -5 : intake.stage === "series-a" ? 5 : 0;
  return base.map((inv) => ({
    ...inv,
    match_score: Math.min(99, Math.max(60, inv.match_score + stageBonus + Math.floor(Math.random() * 6 - 3))),
    match_reasons: [
      ...inv.match_reasons.slice(0, 2),
      `Aligned with ${intake.stage} stage and ${intake.geography.toUpperCase()} geography focus`,
    ],
  }));
}

export function generateMockNarrative(intake: IntakeAnswers): NarrativeSection[] {
  return MOCK_NARRATIVE.map((section) => {
    let content = section.content;
    if (section.id === "problem") {
      content = intake.problem || content;
    } else if (section.id === "solution") {
      content = intake.solution || content;
    } else if (section.id === "market") {
      content = intake.market_size || content;
    } else if (section.id === "business_model") {
      content = intake.business_model || content;
    } else if (section.id === "traction") {
      content = intake.traction || content;
    } else if (section.id === "team") {
      content = intake.team || content;
    } else if (section.id === "ask") {
      content = intake.funding_round || content;
    }
    return { ...section, content };
  });
}

export function generateMockDeck(narrative: NarrativeSection[]): DeckSlide[] {
  return MOCK_DECK.map((slide) => ({ ...slide }));
}

export function generateMockQA(intake: IntakeAnswers): QAItem[] {
  return MOCK_QA.map((qa) => ({
    ...qa,
    answer: qa.answer.replace(/NeuralFlow/g, intake.company_name || "Our company"),
  }));
}
