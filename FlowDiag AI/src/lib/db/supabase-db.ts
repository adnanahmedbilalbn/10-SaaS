import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { MOCK_PROJECTS, MOCK_USER } from "@/lib/mock-data";
import type { Project, SessionUser } from "@/types";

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

function rowToProject(row: Record<string, unknown>): Project {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    name: row.name as string,
    fileName: row.file_name as string,
    meetingDate: (row.meeting_date as string) || "",
    duration: String(row.duration ?? "00:00"),
    status: row.status as Project["status"],
    meetingType: (row.meeting_type as Project["meetingType"]) || undefined,
    attendees: (row.attendees as string[]) || undefined,
    transcript: (row.transcript as Project["transcript"]) || [],
    spec: (row.spec as Project["spec"]) || {
      overview: "",
      functionalRequirements: [],
      userStories: [],
      dataEntities: [],
      apiEndpoints: [],
      openQuestions: [],
      decisions: [],
      outOfScope: [],
      diagrams: [],
    },
  };
}

function projectToRow(project: Project, userId: string) {
  return {
    id: project.id,
    user_id: userId,
    name: project.name,
    file_name: project.fileName,
    meeting_date: project.meetingDate || null,
    duration: project.duration,
    status: project.status,
    meeting_type: project.meetingType || null,
    attendees: project.attendees || [],
    transcript: project.transcript,
    spec: project.spec,
  };
}

export function profileToSessionUser(profile: ProfileRow): SessionUser {
  return {
    id: profile.id,
    email: profile.email,
    full_name: profile.full_name,
    company: profile.company,
    subscription_tier: profile.subscription_tier,
    subscription_status: profile.subscription_status,
    subscription_expires_at: profile.subscription_expires_at,
    trial_ends_at: profile.trial_ends_at,
    stripe_customer_id: profile.stripe_customer_id,
    is_demo: profile.is_demo,
    created_at: profile.created_at,
  };
}

export async function getProfileById(userId: string) {
  const admin = createAdminClient();
  const { data } = await admin.from("profiles").select("*").eq("id", userId).maybeSingle();
  return (data as ProfileRow) || null;
}

export async function getProfileByStripeCustomer(customerId: string) {
  const admin = createAdminClient();
  const { data } = await admin.from("profiles").select("*").eq("stripe_customer_id", customerId).maybeSingle();
  return (data as ProfileRow) || null;
}

export async function getSessionUserFromAuth(): Promise<SessionUser | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const profile = await getProfileById(user.id);
  return profile ? profileToSessionUser(profile) : null;
}

export async function updateProfile(userId: string, updates: Partial<ProfileRow>) {
  const admin = createAdminClient();
  const { data } = await admin.from("profiles").update(updates).eq("id", userId).select("*").single();
  return data ? profileToSessionUser(data as ProfileRow) : null;
}

export async function seedDemoProjects(userId: string) {
  const admin = createAdminClient();
  const { count } = await admin.from("projects").select("*", { count: "exact", head: true }).eq("user_id", userId);
  if (count && count > 0) return;
  await admin.from("projects").insert(
    MOCK_PROJECTS.map((p) => projectToRow({ ...p, user_id: userId }, userId))
  );
}

export async function ensureDemoUser() {
  const email = process.env.DEMO_USER_EMAIL || "demo@flowdiag.ai";
  const password = process.env.DEMO_USER_PASSWORD || "DemoFlowDiag2026!";
  const admin = createAdminClient();
  const { data: existing } = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
  let userId = existing?.id;
  if (!userId) {
    const { data: created, error } = await admin.auth.admin.createUser({
      email, password, email_confirm: true,
      user_metadata: { full_name: MOCK_USER.full_name, company: MOCK_USER.company },
    });
    if (error) throw error;
    userId = created.user!.id;
  }
  await admin.from("profiles").update({
    full_name: MOCK_USER.full_name,
    company: MOCK_USER.company,
    is_demo: true,
    subscription_tier: "team",
    subscription_status: "active",
  }).eq("id", userId);
  await seedDemoProjects(userId);
  return { email, password };
}

export async function getProjects(userId: string): Promise<Project[]> {
  const admin = createAdminClient();
  const { data } = await admin.from("projects").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  return (data || []).map(rowToProject);
}

export async function getProject(userId: string, projectId: string): Promise<Project | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("projects").select("*").eq("user_id", userId).eq("id", projectId).maybeSingle();
  return data ? rowToProject(data) : null;
}

export async function addProject(userId: string, project: Project): Promise<Project | null> {
  const admin = createAdminClient();
  const { error } = await admin.from("projects").insert(projectToRow(project, userId));
  if (error) return null;
  return project;
}

export async function updateProject(userId: string, projectId: string, updates: Partial<Project>): Promise<Project | null> {
  const existing = await getProject(userId, projectId);
  if (!existing) return null;
  const merged = { ...existing, ...updates };
  const admin = createAdminClient();
  const { error } = await admin.from("projects").update({
    name: merged.name,
    file_name: merged.fileName,
    meeting_date: merged.meetingDate,
    duration: merged.duration,
    status: merged.status,
    meeting_type: merged.meetingType,
    attendees: merged.attendees,
    transcript: merged.transcript,
    spec: merged.spec,
    updated_at: new Date().toISOString(),
  }).eq("id", projectId).eq("user_id", userId);
  if (error) return null;
  return merged;
}
