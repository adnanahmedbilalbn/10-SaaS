import { getSessionUser } from "@/lib/auth/session";
import {
  getUserById,
  getPosts,
  getIntegrations,
  getDemoPosts,
  getDemoStats,
  getDemoVoiceProfile,
} from "@/lib/db";
import { MOCK_STATS } from "@/lib/mock-data";
import type { SessionUser, Post, UserIntegrations } from "@/types";

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getSessionUser();
  if (!session) return null;
  return (await getUserById(session.id)) || session;
}

export async function getUserPosts(user: SessionUser): Promise<Post[]> {
  if (user.is_demo) return getDemoPosts();
  return getPosts(user.id);
}

export async function getUserIntegrations(userId: string): Promise<UserIntegrations> {
  return getIntegrations(userId);
}

export async function getUserStats(user: SessionUser) {
  if (user.is_demo) return getDemoStats();
  const posts = await getPosts(user.id);
  return {
    postsPublishedThisMonth: posts.filter((p) => p.status === "published").length,
    profileViews: 0,
    avgEngagementRate: 0,
    followerGrowth: MOCK_STATS.followerGrowth.map((f) => ({ ...f, followers: 0 })),
    topTags: [],
  };
}

export async function getUserVoiceProfile(user: SessionUser) {
  if (user.is_demo) return getDemoVoiceProfile();
  const full = await getUserById(user.id);
  return full?.voice_profile ?? user.voice_profile;
}
