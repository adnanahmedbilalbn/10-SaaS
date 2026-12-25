import { NextResponse } from "next/server";
import { requireAuthUser, canCreateSearch } from "@/lib/auth/session";
import { getUserSearches, createSearch, getDashboardMetrics } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const searches = await getUserSearches(auth.user.id);
  const metrics = await getDashboardMetrics(auth.user.id);

  return NextResponse.json({ searches, metrics });
}

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const searches = await getUserSearches(auth.user.id);
  if (!canCreateSearch(auth.user, searches.length)) {
    return NextResponse.json({ error: "Search limit reached. Upgrade your plan." }, { status: 403 });
  }

  const body = await request.json();
  const search = await createSearch(auth.user.id, body);
  return NextResponse.json({ search });
}
