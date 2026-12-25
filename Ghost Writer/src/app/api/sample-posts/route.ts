import { NextResponse } from "next/server";

import { requireAuthUser } from "@/lib/auth/session";

import { generateSamplePosts } from "@/lib/claude";

import { getUserById, getDemoVoiceProfile } from "@/lib/db";



export async function POST() {

  try {

    const auth = await requireAuthUser();

    if ("response" in auth) return auth.response;



    const voiceProfile = auth.user.is_demo

      ? getDemoVoiceProfile()

      : (await getUserById(auth.user.id))?.voice_profile;



    if (!voiceProfile) {

      return NextResponse.json({ error: "Voice profile not found" }, { status: 400 });

    }



    const samples = await generateSamplePosts(voiceProfile);

    return NextResponse.json({ samples });

  } catch (error) {

    console.error("Sample posts error:", error);

    return NextResponse.json({ error: "Failed to generate samples" }, { status: 500 });

  }

}

