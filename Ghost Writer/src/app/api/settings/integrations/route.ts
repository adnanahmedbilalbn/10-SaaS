import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getIntegrations, setIntegrations } from "@/lib/db";
import type { UserIntegrations } from "@/types";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const integrations = await getIntegrations(user.id);
  return NextResponse.json({
    integrations: {
      anthropic: !!integrations.anthropic_api_key,
      linkedin: !!integrations.linkedin_access_token,
      twitter: !!integrations.twitter_bearer_token,
    },
  });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.is_demo) {
    return NextResponse.json(
      { error: "Create a real account to save your own API keys. Demo uses sample data only." },
      { status: 403 }
    );
  }

  const body = (await request.json()) as UserIntegrations;
  const existing = await getIntegrations(user.id);

  const merged: UserIntegrations = {
    ...existing,
    ...Object.fromEntries(
      Object.entries(body).filter(([, v]) => v !== undefined && v !== "")
    ),
  };

  await setIntegrations(user.id, merged);
  return NextResponse.json({ success: true, message: "Integrations saved securely." });
}
