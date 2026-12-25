import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { MOCK_POSTS, MOCK_STATS, MOCK_USER } from "@/lib/mock-data";
import type { Post, SessionUser, UserIntegrations, VoiceProfile } from "@/types";

type ProfileRow = {
  id: string;
  email: string;
  full_name: string;
  industry: string;
  target_audience: string;
  content_goals: string;
  onboarding_complete: boolean;
  is_demo: boolean;
  subscription_tier: SessionUser["subscription_tier"];
  subscription_status: SessionUser["subscription_status"];
  subscription_expires_at: string | null;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  created_at: string;
};

function rowToPost(row: Record<string, unknown>): Post {
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    title: row.title as string,
    content: row.content as string,
    platform: row.platform as Post["platform"],
    status: row.status as Post["status"],
    topic: row.topic as string,
    voice_score: row.voice_score as number | null,
    scheduled_at: (row.scheduled_at as string) || null,
    published_at: (row.published_at as string) || null,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

function postToRow(post: Post, userId: string) {
  return {
    id: post.id,
    user_id: userId,
    title: post.title,
    content: post.content,
    platform: post.platform,
    status: post.status,
    topic: post.topic,
    voice_score: post.voice_score,
    scheduled_at: post.scheduled_at,
    published_at: post.published_at,
    created_at: post.created_at,
    updated_at: post.updated_at,
  };
}

async function getVoiceProfile(userId: string): Promise<VoiceProfile | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("voice_profiles")
    .select("profile")
    .eq("user_id", userId)
    .maybeSingle();
  return (data?.profile as VoiceProfile) || null;
}

export function profileToSessionUser(
  profile: ProfileRow,
  voiceProfile: VoiceProfile | null = null
): SessionUser {
  return {
    id: profile.id,
    email: profile.email,
    full_name: profile.full_name,
    industry: profile.industry,
    target_audience: profile.target_audience,
    content_goals: profile.content_goals,
    voice_profile: voiceProfile,
    onboarding_complete: profile.onboarding_complete,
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

  const voiceProfile = await getVoiceProfile(user.id);
  return profileToSessionUser(profile, voiceProfile);
}

export async function getUserById(userId: string): Promise<SessionUser | null> {
  const profile = await getProfileById(userId);
  if (!profile) return null;
  const voiceProfile = await getVoiceProfile(userId);
  return profileToSessionUser(profile, voiceProfile);
}

type ProfileUpdates = Partial<
  Pick<
    ProfileRow,
    | "full_name"
    | "industry"
    | "target_audience"
    | "content_goals"
    | "onboarding_complete"
    | "subscription_tier"
    | "subscription_status"
    | "subscription_expires_at"
    | "trial_ends_at"
    | "stripe_customer_id"
    | "is_demo"
  >
>;

export async function updateProfile(
  userId: string,
  updates: ProfileUpdates & { voice_profile?: VoiceProfile | null }
): Promise<SessionUser | null> {
  const { voice_profile, ...profileUpdates } = updates;
  const admin = createAdminClient();

  if (Object.keys(profileUpdates).length > 0) {
    const { error } = await admin.from("profiles").update(profileUpdates).eq("id", userId);
    if (error) return null;
  }

  if (voice_profile !== undefined) {
    await admin
      .from("voice_profiles")
      .upsert({
        user_id: userId,
        profile: voice_profile,
        updated_at: new Date().toISOString(),
      });
  }

  return getUserById(userId);
}

export async function getIntegrations(userId: string): Promise<UserIntegrations> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_integrations")
    .select("integrations")
    .eq("user_id", userId)
    .maybeSingle();
  return (data?.integrations as UserIntegrations) || {};
}

export async function setIntegrations(
  userId: string,
  integrations: UserIntegrations
): Promise<UserIntegrations> {
  const admin = createAdminClient();
  await admin.from("user_integrations").upsert({
    user_id: userId,
    integrations,
    updated_at: new Date().toISOString(),
  });
  return integrations;
}

export async function getPosts(userId: string): Promise<Post[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("posts")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => rowToPost(row));
}

export async function getPost(userId: string, postId: string): Promise<Post | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("posts")
    .select("*")
    .eq("user_id", userId)
    .eq("id", postId)
    .maybeSingle();
  if (error || !data) return null;
  return rowToPost(data);
}

export async function setPosts(userId: string, posts: Post[]): Promise<Post[]> {
  const admin = createAdminClient();
  await admin.from("posts").delete().eq("user_id", userId);
  if (posts.length > 0) {
    await admin.from("posts").insert(posts.map((p) => postToRow(p, userId)));
  }
  return posts;
}

export async function appendPosts(userId: string, newPosts: Post[]): Promise<Post[]> {
  const admin = createAdminClient();
  if (newPosts.length > 0) {
    await admin.from("posts").insert(newPosts.map((p) => postToRow(p, userId)));
  }
  return getPosts(userId);
}

export async function seedDemoPosts(userId: string): Promise<void> {
  const admin = createAdminClient();
  const { count } = await admin
    .from("posts")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);
  if (count && count > 0) return;

  await admin.from("posts").insert(
    MOCK_POSTS.map((p) => postToRow({ ...p, user_id: userId }, userId))
  );
}

export async function ensureDemoUser(): Promise<{ email: string; password: string }> {
  const email = process.env.DEMO_USER_EMAIL || "demo@ghostwriter.ai";
  const password = process.env.DEMO_USER_PASSWORD || "DemoGhostWriter2026!";
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  let userId = existing?.id;

  if (!userId) {
    const { data: created, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: MOCK_USER.full_name,
        industry: MOCK_USER.industry,
        target_audience: MOCK_USER.target_audience,
        content_goals: MOCK_USER.content_goals,
      },
    });
    if (error) throw error;
    userId = created.user!.id;
  }

  await admin
    .from("profiles")
    .update({
      full_name: MOCK_USER.full_name,
      industry: MOCK_USER.industry,
      target_audience: MOCK_USER.target_audience,
      content_goals: MOCK_USER.content_goals,
      onboarding_complete: true,
      is_demo: true,
      subscription_tier: "pro",
      subscription_status: "active",
      trial_ends_at: null,
    })
    .eq("id", userId);

  await admin.from("voice_profiles").upsert({
    user_id: userId,
    profile: MOCK_USER.voice_profile,
    updated_at: new Date().toISOString(),
  });

  await admin.from("user_integrations").upsert({
    user_id: userId,
    integrations: {
      anthropic_api_key: "demo-key",
      linkedin_access_token: "demo-token",
      twitter_bearer_token: "demo-token",
    },
    updated_at: new Date().toISOString(),
  });

  await seedDemoPosts(userId);
  return { email, password };
}

export function getDemoPosts(): Post[] {
  return MOCK_POSTS;
}

export function getDemoStats() {
  return MOCK_STATS;
}

export function getDemoVoiceProfile(): VoiceProfile {
  return MOCK_USER.voice_profile!;
}
