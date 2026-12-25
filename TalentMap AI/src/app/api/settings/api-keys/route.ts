import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserApiKeys, updateUserApiKeys } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const keys = await getUserApiKeys(auth.user.id);
  const masked = Object.fromEntries(
    Object.entries(keys).map(([k, v]) => [k, v ? `${v.slice(0, 4)}${"•".repeat(12)}` : ""])
  );

  return NextResponse.json({ keys: masked });
}

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const keys = await request.json();
  const updated = await updateUserApiKeys(auth.user.id, keys);
  return NextResponse.json({ ok: true, keys: Object.keys(updated) });
}
