import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getCompanyProfile, saveNarrative } from "@/lib/db";
import { regenerateSection, critiqueSection } from "@/lib/claude";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const profile = await getCompanyProfile(auth.user.id);
  return NextResponse.json({ narrative: profile.narrative });
}

export async function PUT(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const { sections } = await request.json();
  await saveNarrative(auth.user.id, sections);
  return NextResponse.json({ success: true });
}

export async function PATCH(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const { sectionId, direction, critique } = await request.json();
  const profile = await getCompanyProfile(user.id);
  const section = profile.narrative.find((s) => s.id === sectionId);
  if (!section) return NextResponse.json({ error: "Section not found" }, { status: 404 });

  if (critique) {
    const feedback = await critiqueSection(user.id, section);
    return NextResponse.json({
      critique: feedback || "Strong section overall. Consider adding specific metrics to strengthen credibility. A VC would want to see quantified market pain and clearer differentiation from incumbents.",
    });
  }

  if (direction) {
    const content = await regenerateSection(user.id, section, direction);
    if (content) {
      const updated = profile.narrative.map((s) =>
        s.id === sectionId ? { ...s, content } : s
      );
      await saveNarrative(user.id, updated);
      return NextResponse.json({ content });
    }
  }

  return NextResponse.json({ error: "Failed to regenerate" }, { status: 500 });
}
