import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Post, SessionUser, UserIntegrations, VoiceProfile } from "@/types";
import * as local from "@/lib/store/local-db";
import * as supabase from "./supabase-db";

export { isSupabaseConfigured };

export async function getUserById(userId: string): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) return supabase.getUserById(userId);
  const user = local.getLocalUser(userId);
  if (!user) return null;
  const { password_hash, integrations, posts, ...session } = user;
  void password_hash;
  void integrations;
  void posts;
  return session;
}

export async function updateUser(
  userId: string,
  updates: Partial<SessionUser>
): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) return supabase.updateProfile(userId, updates);
  return local.updateLocalUser(userId, updates);
}

export async function getUserByStripeCustomer(customerId: string): Promise<SessionUser | null> {
  if (!isSupabaseConfigured()) return null;
  const profile = await supabase.getProfileByStripeCustomer(customerId);
  if (!profile) return null;
  const voiceProfile = await supabase.getUserById(profile.id);
  return voiceProfile;
}

export async function ensureDemoUser(): Promise<{ email: string; password: string } | null> {
  if (isSupabaseConfigured()) return supabase.ensureDemoUser();
  return null;
}

export function createDemoUserLocal(): SessionUser {
  return local.createDemoUser();
}

export function authenticateLocalUser(email: string, password: string): SessionUser | null {
  return local.authenticateLocalUser(email, password);
}

export function createLocalUser(email: string, password: string, fullName: string): SessionUser {
  return local.createLocalUser(email, password, fullName);
}

export function getLocalUser(id: string) {
  return local.getLocalUser(id);
}

export async function getIntegrations(userId: string): Promise<UserIntegrations> {
  if (isSupabaseConfigured()) return supabase.getIntegrations(userId);
  return local.getLocalIntegrations(userId);
}

export async function setIntegrations(
  userId: string,
  integrations: UserIntegrations
): Promise<UserIntegrations> {
  if (isSupabaseConfigured()) return supabase.setIntegrations(userId, integrations);
  local.setLocalIntegrations(userId, integrations);
  return integrations;
}

export async function getPosts(userId: string): Promise<Post[]> {
  if (isSupabaseConfigured()) return supabase.getPosts(userId);
  return local.getLocalPosts(userId);
}

export async function getPost(userId: string, postId: string): Promise<Post | null> {
  if (isSupabaseConfigured()) return supabase.getPost(userId, postId);
  return local.getLocalPost(userId, postId);
}

export async function setPosts(userId: string, posts: Post[]): Promise<Post[]> {
  if (isSupabaseConfigured()) return supabase.setPosts(userId, posts);
  local.setLocalPosts(userId, posts);
  return posts;
}

export async function appendPosts(userId: string, newPosts: Post[]): Promise<Post[]> {
  if (isSupabaseConfigured()) return supabase.appendPosts(userId, newPosts);
  return local.appendLocalPosts(userId, newPosts);
}

export async function updatePost(
  userId: string,
  postId: string,
  updates: Partial<Post>
): Promise<Post | null> {
  const posts = await getPosts(userId);
  const index = posts.findIndex((p) => p.id === postId);
  if (index === -1) return null;
  posts[index] = { ...posts[index], ...updates, updated_at: new Date().toISOString() };
  await setPosts(userId, posts);
  return posts[index];
}

export function getDemoPosts(): Post[] {
  return local.getDemoPosts();
}

export function getDemoStats() {
  return local.getDemoStats();
}

export function getDemoVoiceProfile(): VoiceProfile {
  return local.getDemoVoiceProfile();
}
