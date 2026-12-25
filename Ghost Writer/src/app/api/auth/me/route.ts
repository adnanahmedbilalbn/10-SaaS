import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getUserById } from "@/lib/db";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const user = await getUserById(session.id);
  return NextResponse.json({ user: user || session });
}
