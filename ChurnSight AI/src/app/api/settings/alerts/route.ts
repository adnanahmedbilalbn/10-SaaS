import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserAlertConfig, updateUserAlertConfig } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const config = await getUserAlertConfig(auth.user.id);
  return NextResponse.json({ config });
}

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const body = await request.json();
  const config = await updateUserAlertConfig(auth.user.id, body);
  return NextResponse.json({ config });
}
