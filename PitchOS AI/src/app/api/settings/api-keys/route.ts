import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserApiKeys, updateUserApiKeys } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const keys = await getUserApiKeys(auth.user.id);
  return NextResponse.json({ keys });
}

export async function PUT(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const keys = await request.json();
  const updated = await updateUserApiKeys(auth.user.id, keys);
  return NextResponse.json({ keys: updated });
}
