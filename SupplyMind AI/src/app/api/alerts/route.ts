import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getAlertConfig, updateAlertConfig } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const config = await getAlertConfig(user.id);
  return NextResponse.json({ config });
}

export async function PUT(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const config = await request.json();
  const updated = await updateAlertConfig(user.id, config);
  return NextResponse.json({ config: updated });
}
