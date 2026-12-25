import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { searchCaseLaw } from "@/lib/courtlistener";

export async function GET(
  _request: Request,
  { params }: { params: { jurisdiction: string; query: string } }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const jurisdiction = decodeURIComponent(params.jurisdiction);
  const query = decodeURIComponent(params.query);

  const results = await searchCaseLaw(user.id, jurisdiction, query);
  return NextResponse.json({ results });
}
