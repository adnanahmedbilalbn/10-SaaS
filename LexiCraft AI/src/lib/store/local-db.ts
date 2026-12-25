import crypto from "crypto";
import type { SessionUser, ApiKeys, LegalDocument } from "@/types";
import { MOCK_DOCUMENTS, MOCK_USER } from "@/lib/mock-data";

type StoredUser = SessionUser & {
  password_hash?: string;
  api_keys: ApiKeys;
  documents: LegalDocument[];
};

declare const globalThis: {
  __lc_users?: Map<string, StoredUser>;
  __lc_emailIndex?: Map<string, string>;
} & typeof global;

const users: Map<string, StoredUser> =
  globalThis.__lc_users ?? (globalThis.__lc_users = new Map());
const emailIndex: Map<string, string> =
  globalThis.__lc_emailIndex ?? (globalThis.__lc_emailIndex = new Map());
const documentsIndex = new Map<string, LegalDocument>();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "lc-salt").digest("hex");
}

function stripSensitive(user: StoredUser): SessionUser {
  const { password_hash: _, api_keys: __, documents: ___, ...session } = user;
  return session;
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
    documents_used_this_month: 0,
    password_hash: hashPassword(password),
    api_keys: {},
    documents: [],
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

export function getUserDocuments(userId: string): LegalDocument[] {
  const user = users.get(userId);
  return user?.documents || [];
}

export function getDocument(documentId: string): LegalDocument | null {
  return documentsIndex.get(documentId) || null;
}

export function getUserDocument(userId: string, documentId: string): LegalDocument | null {
  const doc = documentsIndex.get(documentId);
  if (!doc || doc.user_id !== userId) return null;
  return doc;
}

export function saveDocument(userId: string, doc: LegalDocument): LegalDocument {
  const user = users.get(userId);
  if (!user) throw new Error("User not found");

  const existing = user.documents.findIndex((d) => d.id === doc.id);
  if (existing >= 0) {
    user.documents[existing] = doc;
  } else {
    user.documents.unshift(doc);
    user.documents_used_this_month += 1;
  }

  documentsIndex.set(doc.id, doc);
  users.set(userId, user);
  return doc;
}

export function updateDocument(userId: string, documentId: string, updates: Partial<LegalDocument>): LegalDocument | null {
  const doc = getUserDocument(userId, documentId);
  if (!doc) return null;
  const updated = { ...doc, ...updates, updated_at: new Date().toISOString() };
  saveDocument(userId, updated);
  return updated;
}

export function deleteDocument(userId: string, documentId: string): boolean {
  const user = users.get(userId);
  if (!user) return false;
  const idx = user.documents.findIndex((d) => d.id === documentId);
  if (idx < 0) return false;
  user.documents.splice(idx, 1);
  documentsIndex.delete(documentId);
  users.set(userId, user);
  return true;
}

export function duplicateDocument(userId: string, documentId: string): LegalDocument | null {
  const doc = getUserDocument(userId, documentId);
  if (!doc) return null;
  const copy: LegalDocument = {
    ...doc,
    id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: `${doc.name} (Copy)`,
    status: "draft",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    signed_at: null,
    signers: [],
  };
  saveDocument(userId, copy);
  return copy;
}

export function createDemoUser(): SessionUser {
  const demo: StoredUser = {
    ...MOCK_USER,
    password_hash: undefined,
    api_keys: {},
    documents: MOCK_DOCUMENTS.map((d) => ({ ...d, user_id: MOCK_USER.id })),
  };

  users.set(demo.id, demo);
  emailIndex.set(demo.email, demo.id);
  MOCK_DOCUMENTS.forEach((d) => documentsIndex.set(d.id, { ...d, user_id: demo.id }));
  return stripSensitive(demo);
}

export function getEffectiveApiKey(userId: string, key: keyof ApiKeys): string | undefined {
  const userKeys = getUserApiKeys(userId);
  const userVal = userKeys[key];
  if (userVal) return userVal;

  const envMap: Record<string, string | undefined> = {
    anthropic_key: process.env.ANTHROPIC_API_KEY,
    docusign_integration_key: process.env.DOCUSIGN_INTEGRATION_KEY,
    docusign_account_id: process.env.DOCUSIGN_ACCOUNT_ID,
    courtlistener_token: process.env.COURTLISTENER_API_TOKEN,
    resend_api_key: process.env.RESEND_API_KEY,
    stripe_secret: process.env.STRIPE_SECRET_KEY,
  };
  return envMap[key];
}
