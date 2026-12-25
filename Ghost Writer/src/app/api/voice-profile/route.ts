import { NextResponse } from "next/server";
import { analyzeVoiceProfile } from "@/lib/claude";
import { getSessionUser, setSessionCookie } from "@/lib/auth/session";
import { updateUser } from "@/lib/db";
import type { OnboardingStep1, VoiceInterviewAnswers } from "@/types";

export async function POST(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { step1, answers } = (await request.json()) as {
      step1: OnboardingStep1;
      answers: VoiceInterviewAnswers;
    };

    const voiceProfile = await analyzeVoiceProfile(answers, {
      industry: step1.industry,
      target_audience: step1.target_audience,
      content_goals: step1.content_goals,
    });

    const updated = await updateUser(session.id, {
      full_name: step1.full_name,
      industry: step1.industry,
      target_audience: step1.target_audience,
      content_goals: step1.content_goals,
      voice_profile: voiceProfile,
      onboarding_complete: true,
    });

    if (updated) {
      await setSessionCookie(updated);
    }

    return NextResponse.json({
      success: true,
      voiceProfile,
      user: updated,
    });
  } catch (error) {
    console.error("Voice profile error:", error);
    return NextResponse.json({ error: "Failed to create voice profile" }, { status: 500 });
  }
}
