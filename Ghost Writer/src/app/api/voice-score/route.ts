import { NextResponse } from "next/server";

import { requireAuthUser } from "@/lib/auth/session";

import { scoreVoiceMatch } from "@/lib/claude";

import { getUserById, getDemoVoiceProfile } from "@/lib/db";

import type { VoiceProfile } from "@/types";



export async function POST(request: Request) {

  try {

    const auth = await requireAuthUser();

    if ("response" in auth) return auth.response;



    const { draft, voiceProfile: clientProfile } = (await request.json()) as {

      draft: string;

      voiceProfile?: VoiceProfile;

    };



    const voiceProfile =

      clientProfile ||

      (auth.user.is_demo

        ? getDemoVoiceProfile()

        : (await getUserById(auth.user.id))?.voice_profile);



    if (!draft || !voiceProfile) {

      return NextResponse.json({ error: "Missing draft or voice profile" }, { status: 400 });

    }



    const result = await scoreVoiceMatch(draft, voiceProfile);

    return NextResponse.json(result);

  } catch (error) {

    console.error("Voice score error:", error);

    return NextResponse.json({ error: "Failed to score voice" }, { status: 500 });

  }

}

