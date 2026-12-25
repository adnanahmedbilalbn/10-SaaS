import { NextResponse } from "next/server";

import { requireAuthUser } from "@/lib/auth/session";

import { generateDrafts } from "@/lib/claude";

import { appendPosts, getUserById, getDemoPosts } from "@/lib/db";

import type { Post } from "@/types";



export async function POST() {

  try {

    const auth = await requireAuthUser();

    if ("response" in auth) return auth.response;

    const session = auth.user;



    if (session.is_demo) {

      return NextResponse.json({ posts: getDemoPosts() });

    }



    const user = await getUserById(session.id);

    const voiceProfile = user?.voice_profile;

    if (!voiceProfile) {

      return NextResponse.json({ error: "Complete onboarding to generate drafts" }, { status: 400 });

    }



    const drafts = await generateDrafts(voiceProfile, 5);

    const posts: Post[] = drafts.map((draft, i) => ({

      id: `post-new-${Date.now()}-${i}`,

      user_id: session.id,

      title: draft.title,

      content: draft.content,

      platform: draft.platform,

      status: "draft" as const,

      topic: draft.topic,

      voice_score: null,

      scheduled_at: null,

      published_at: null,

      created_at: new Date().toISOString(),

      updated_at: new Date().toISOString(),

    }));



    const saved = await appendPosts(session.id, posts);

    return NextResponse.json({ posts: saved });

  } catch (error) {

    console.error("Generate drafts error:", error);

    return NextResponse.json({ error: "Failed to generate drafts" }, { status: 500 });

  }

}

