import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { extractSpecFromTranscript } from "@/lib/claude";

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const { transcript, projectName } = await request.json();

  if (!transcript?.trim()) {
    return NextResponse.json({ error: "Transcript is required" }, { status: 400 });
  }

  const spec = await extractSpecFromTranscript(transcript, projectName);
  return NextResponse.json({ spec, source: process.env.ANTHROPIC_API_KEY ? "claude" : "demo" });
}
