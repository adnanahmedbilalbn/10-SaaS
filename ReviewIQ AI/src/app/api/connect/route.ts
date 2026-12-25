import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserSources, connectSource } from "@/lib/db";
import type { ReviewSource } from "@/types";

const SOURCE_CONFIG: Record<ReviewSource, { name: string; defaultCount: number }> = {
  app_store: { name: "App Store Connect", defaultCount: 847 },
  google_play: { name: "Google Play", defaultCount: 312 },
  g2: { name: "G2", defaultCount: 156 },
  capterra: { name: "Capterra", defaultCount: 89 },
  trustpilot: { name: "Trustpilot", defaultCount: 88 },
  amazon: { name: "Amazon", defaultCount: 234 },
  csv: { name: "Custom CSV", defaultCount: 0 },
};

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const connected = await getUserSources(user.id);
  const allSources = Object.entries(SOURCE_CONFIG).map(([source, config]) => {
    const existing = connected.find((s) => s.source === source);
    return (
      existing || {
        id: `src-${source}`,
        user_id: user.id,
        source: source as ReviewSource,
        name: config.name,
        connected: false,
        review_count: 0,
        last_sync: null,
        status: "idle" as const,
      }
    );
  });

  return NextResponse.json({ sources: allSources });
}

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const { source } = await request.json();
  const config = SOURCE_CONFIG[source as ReviewSource];
  if (!config) return NextResponse.json({ error: "Invalid source" }, { status: 400 });

  const connected = await connectSource(user.id, {
    id: `src-${source}-${Date.now()}`,
    user_id: user.id,
    source,
    name: config.name,
    connected: true,
    review_count: config.defaultCount,
    last_sync: new Date().toISOString(),
    status: "connected",
  });

  return NextResponse.json({ source: connected, message: `Found ${config.defaultCount} reviews` });
}
