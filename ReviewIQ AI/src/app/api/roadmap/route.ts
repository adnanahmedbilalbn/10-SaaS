import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getRoadmap } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  return NextResponse.json({ roadmap: await getRoadmap(user.id) });
}
