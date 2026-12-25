import { NextResponse } from "next/server";

import { requireAuthUser } from "@/lib/auth/session";

import { regeneratePost } from "@/lib/claude";

import { getUserById, getDemoVoiceProfile } from "@/lib/db";

import type { ToneAdjustment, VoiceProfile } from "@/types";



export async function POST(request: Request) {

  try {

    const auth = await requireAuthUser();

    if ("response" in auth) return auth.response;



    const { draft, instructions, tone, voiceProfile: clientProfile } = (await request.json()) as {

      draft: string;

      instructions: string;

      tone?: ToneAdjustment;

      voiceProfile?: VoiceProfile;

    };



    const voiceProfile =

      clientProfile ||

      (auth.user.is_demo

        ? getDemoVoiceProfile()

        : (await getUserById(auth.user.id))?.voice_profile);



    if (!voiceProfile) {

      return NextResponse.json({ error: "Voice profile required" }, { status: 400 });

    }



    const content = await regeneratePost(

      draft,

      voiceProfile,

      instructions || "Improve this post",

      tone

    );

    return NextResponse.json({ content });

  } catch (error) {

    console.error("Regenerate error:", error);

    return NextResponse.json({ error: "Failed to regenerate" }, { status: 500 });

  }

}

