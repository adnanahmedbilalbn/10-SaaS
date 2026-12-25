import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getUserDocuments } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const documents = await getUserDocuments(user.id);
  return NextResponse.json({ documents });
}
