import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";

export async function POST() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  return NextResponse.json({
    events_synced: 12847,
    sources: ["segment", "intercom"],
    last_sync: new Date().toISOString(),
  });
}
