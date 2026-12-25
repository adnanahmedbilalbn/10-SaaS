import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserCandidates, getCandidate, updateCandidate } from "@/lib/db";

export async function GET(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const searchId = searchParams.get("search_id") || undefined;
  const candidateId = searchParams.get("id");

  if (candidateId) {
    const candidate = await getCandidate(auth.user.id, candidateId);
    if (!candidate) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ candidate });
  }

  const candidates = await getUserCandidates(auth.user.id, searchId);
  return NextResponse.json({ candidates });
}

export async function PATCH(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const { id, ...updates } = await request.json();
  const candidate = await updateCandidate(auth.user.id, id, updates);
  if (!candidate) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ candidate });
}
