import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserCandidates, getUserSearches } from "@/lib/db";
import type { CandidateStatus } from "@/types";

const COLUMNS: { id: CandidateStatus; title: string }[] = [
  { id: "sourced", title: "Sourced" },
  { id: "reviewed", title: "Reviewed" },
  { id: "emailed", title: "Emailed" },
  { id: "replied", title: "Replied" },
  { id: "interview", title: "Interview Scheduled" },
  { id: "offer", title: "Offer" },
  { id: "closed", title: "Closed" },
];

export async function GET(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const searchFilter = searchParams.get("search_id");

  let candidates = await getUserCandidates(auth.user.id);
  if (searchFilter) {
    candidates = candidates.filter((c) => c.search_id === searchFilter);
  }

  const searches = await getUserSearches(auth.user.id);
  const pipeline = COLUMNS.map((col) => ({
    ...col,
    candidates: candidates.filter((c) => c.status === col.id),
  }));

  return NextResponse.json({ pipeline, searches });
}
