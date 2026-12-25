import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import {
  getCandidate,
  getSearch,
  getUserById,
  generateCandidateOutreach,
  updateCandidate,
  createOutreachEvent,
  getEffectiveApiKey,
} from "@/lib/db";
import { buildOutreachPrompt, generateWithClaude } from "@/lib/claude";
import { sendOutreachEmail } from "@/lib/auth/email";

export async function GET(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const candidateId = searchParams.get("candidate_id");
  if (!candidateId) return NextResponse.json({ error: "candidate_id required" }, { status: 400 });

  const email = await generateCandidateOutreach(auth.user.id, candidateId);
  return NextResponse.json({ email });
}

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const { candidate_id, subject, body, send } = await request.json();
  const candidate = await getCandidate(auth.user.id, candidate_id);
  if (!candidate) return NextResponse.json({ error: "Candidate not found" }, { status: 404 });

  const search = await getSearch(auth.user.id, candidate.search_id);
  const storedUser = (await getUserById(auth.user.id)) || auth.user;
  const company = storedUser.company || "our company";
  const role = search?.title || "open role";

  let emailBody = body;
  if (!emailBody) {
    const apiKey = await getEffectiveApiKey(auth.user.id, "anthropic_key");
    const prompt = buildOutreachPrompt(
      candidate.name,
      role,
      company,
      candidate.github_data?.claude_analysis || candidate.signal_bullets.join("; "),
      `${candidate.current_role} at ${candidate.company}`,
      candidate.research_data?.publications.map((p) => p.title).join("; ") || ""
    );
    emailBody = await generateWithClaude(prompt, apiKey || undefined);
    if (emailBody.startsWith("[Demo mode")) {
      emailBody = await generateCandidateOutreach(auth.user.id, candidate_id);
    }
  }

  if (send && candidate.email) {
    const resendKey = await getEffectiveApiKey(auth.user.id, "resend_api_key");
    await sendOutreachEmail(
      candidate.email,
      subject || `Re: ${role} at ${company}`,
      emailBody,
      resendKey || undefined
    );
    await updateCandidate(auth.user.id, candidate_id, {
      status: "emailed",
      outreach_email: emailBody,
      outreach_sent_at: new Date().toISOString(),
    });
    await createOutreachEvent(auth.user.id, {
      user_id: auth.user.id,
      candidate_id,
      search_id: candidate.search_id,
      subject: subject || `Re: ${role} at ${company}`,
      body: emailBody,
      sent_at: new Date().toISOString(),
      opened: false,
      replied: false,
      personalization_type: candidate.source === "github" ? "github_project" : "career_reference",
    });
  }

  return NextResponse.json({ email: emailBody, sent: !!send });
}
