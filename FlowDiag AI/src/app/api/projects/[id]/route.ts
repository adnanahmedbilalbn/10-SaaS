import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getProject } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const project = await getProject(auth.user.id, params.id);
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ project });
}
