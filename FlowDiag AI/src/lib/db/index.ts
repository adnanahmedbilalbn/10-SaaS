import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Project, SessionUser } from "@/types";
import * as local from "@/lib/store/local-db";
import * as supabase from "./supabase-db";
import { MOCK_PROJECTS } from "@/lib/mock-data";

export { isSupabaseConfigured };

export async function updateUser(userId: string, updates: Partial<SessionUser>) {
  if (isSupabaseConfigured()) return supabase.updateProfile(userId, updates);
  return local.updateLocalUser(userId, updates);
}

export async function getUserByStripeCustomer(customerId: string) {
  if (!isSupabaseConfigured()) return null;
  const p = await supabase.getProfileByStripeCustomer(customerId);
  return p ? supabase.profileToSessionUser(p) : null;
}

export async function ensureDemoUser() {
  if (isSupabaseConfigured()) return supabase.ensureDemoUser();
  return null;
}

export function createDemoUserLocal() { return local.createDemoUser(); }
export function authenticateLocalUser(e: string, p: string) { return local.authenticateLocalUser(e, p); }
export function createLocalUser(e: string, p: string, n: string) { return local.createLocalUser(e, p, n); }
export function getLocalUser(id: string) { return local.getLocalUser(id); }

export async function getProjects(userId: string, isDemo?: boolean): Promise<Project[]> {
  if (isSupabaseConfigured()) return supabase.getProjects(userId);
  if (isDemo) return MOCK_PROJECTS;
  return local.getLocalProjects(userId);
}

export async function getProject(userId: string, projectId: string): Promise<Project | null> {
  if (isSupabaseConfigured()) return supabase.getProject(userId, projectId);
  return local.getLocalProject(userId, projectId);
}

export async function addProject(userId: string, project: Project): Promise<Project | null> {
  if (isSupabaseConfigured()) return supabase.addProject(userId, project);
  return local.addLocalProject(userId, project);
}

export async function updateProject(userId: string, projectId: string, updates: Partial<Project>) {
  if (isSupabaseConfigured()) return supabase.updateProject(userId, projectId, updates);
  return local.updateLocalProject(userId, projectId, updates);
}
