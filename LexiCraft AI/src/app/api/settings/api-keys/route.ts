import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getUserApiKeys, updateUserApiKeys } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const keys = await getUserApiKeys(user.id);
  return NextResponse.json({ keys });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { keys } = await request.json();
  const updated = await updateUserApiKeys(user.id, keys);
  return NextResponse.json({ keys: updated, message: "API keys saved" });
}
