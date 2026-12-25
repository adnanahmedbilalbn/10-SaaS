import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { MOCK_DOCUMENTS } from "@/lib/mock-data";
import type { ApiKeys, DocumentStatus, LegalDocument, SessionUser } from "@/types";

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
  documents_used_this_month: number;
  created_at: string;
};

type DocumentContent = {
  sections: LegalDocument["sections"];
  interview_answers: LegalDocument["interview_answers"];
  risk_flags: LegalDocument["risk_flags"];
  signers: LegalDocument["signers"];
};

function rowToDocument(row: Record<string, unknown>): LegalDocument {
  const content = (row.content as DocumentContent) || {};
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    name: row.name as string,
    type: row.type as string,
    type_id: row.type_id as string,
    jurisdiction: row.jurisdiction as string,
    status: row.status as DocumentStatus,
    sections: content.sections || [],
    interview_answers: content.interview_answers || {},
    risk_flags: content.risk_flags || [],
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
    signed_at: (row.signed_at as string) || null,
    signers: content.signers || [],
  };
}

function documentToRow(doc: LegalDocument) {
  return {
    id: doc.id,
    user_id: doc.user_id,
    name: doc.name,
    type: doc.type,
    type_id: doc.type_id,
    jurisdiction: doc.jurisdiction,
    status: doc.status,
    content: {
      sections: doc.sections,
      interview_answers: doc.interview_answers,
      risk_flags: doc.risk_flags,
      signers: doc.signers,
    },
    signed_at: doc.signed_at,
    created_at: doc.created_at,
    updated_at: doc.updated_at,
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
    documents_used_this_month: profile.documents_used_this_month,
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

async function incrementDocumentsUsed(userId: string): Promise<void> {
  const profile = await getProfileById(userId);
  if (!profile) return;
  await updateProfile(userId, {
    documents_used_this_month: profile.documents_used_this_month + 1,
  });
}

export async function seedDocumentsForUser(userId: string): Promise<void> {
  const admin = createAdminClient();
  const { count } = await admin
    .from("documents")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  if (count && count > 0) return;

  const docs = MOCK_DOCUMENTS.map((d) =>
    documentToRow({ ...d, user_id: userId, id: `${d.id}-${userId.slice(0, 8)}` })
  );

  await admin.from("documents").insert(docs);
}

export async function ensureDemoUser(): Promise<{ email: string; password: string }> {
  const email = process.env.DEMO_USER_EMAIL || "demo@lexicraft.ai";
  const password = process.env.DEMO_USER_PASSWORD || "DemoLexiCraft2026!";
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
      user_metadata: { full_name: "Sarah Chen", company: "Chen & Associates" },
    });
    if (error) throw error;
    if (!created.user) throw new Error("Failed to create demo user");

    await admin
      .from("profiles")
      .update({
        full_name: "Sarah Chen",
        company: "Chen & Associates",
        is_demo: true,
        subscription_tier: "professional",
        subscription_status: "active",
        trial_ends_at: null,
        documents_used_this_month: 4,
      })
      .eq("id", created.user.id);

    await seedDocumentsForUser(created.user.id);
  } else {
    await admin
      .from("profiles")
      .update({
        is_demo: true,
        subscription_tier: "professional",
        subscription_status: "active",
        documents_used_this_month: 4,
      })
      .eq("id", existing.id);
    await seedDocumentsForUser(existing.id);
  }

  return { email, password };
}

export async function getUserDocuments(userId: string): Promise<LegalDocument[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("documents")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => rowToDocument(row));
}

export async function getUserDocument(
  userId: string,
  documentId: string
): Promise<LegalDocument | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("documents")
    .select("*")
    .eq("user_id", userId)
    .eq("id", documentId)
    .maybeSingle();
  if (error || !data) return null;
  return rowToDocument(data);
}

export async function saveDocument(userId: string, doc: LegalDocument): Promise<LegalDocument> {
  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("documents")
    .select("id")
    .eq("user_id", userId)
    .eq("id", doc.id)
    .maybeSingle();

  const row = documentToRow({ ...doc, user_id: userId });
  const { error } = await admin.from("documents").upsert(row);
  if (error) throw error;

  if (!existing) {
    await incrementDocumentsUsed(userId);
  }

  return { ...doc, user_id: userId };
}

export async function updateDocument(
  userId: string,
  documentId: string,
  updates: Partial<LegalDocument>
): Promise<LegalDocument | null> {
  const doc = await getUserDocument(userId, documentId);
  if (!doc) return null;
  const updated = { ...doc, ...updates, updated_at: new Date().toISOString() };
  return saveDocument(userId, updated);
}

export async function deleteDocument(userId: string, documentId: string): Promise<boolean> {
  const admin = createAdminClient();
  const { error } = await admin
    .from("documents")
    .delete()
    .eq("user_id", userId)
    .eq("id", documentId);
  return !error;
}

export async function duplicateDocument(
  userId: string,
  documentId: string
): Promise<LegalDocument | null> {
  const doc = await getUserDocument(userId, documentId);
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
  return saveDocument(userId, copy);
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
  if (keys[keyName]) return keys[keyName]!;

  const envMap: Record<string, string | undefined> = {
    anthropic_key: process.env.ANTHROPIC_API_KEY,
    docusign_integration_key: process.env.DOCUSIGN_INTEGRATION_KEY,
    docusign_account_id: process.env.DOCUSIGN_ACCOUNT_ID,
    courtlistener_token: process.env.COURTLISTENER_API_TOKEN,
    resend_api_key: process.env.RESEND_API_KEY,
    stripe_secret: process.env.STRIPE_SECRET_KEY,
  };
  return envMap[keyName] || null;
}
