import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { explainClause } from "@/lib/claude";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { clause, document_type } = await request.json();
  if (!clause) return NextResponse.json({ error: "Clause text required" }, { status: 400 });

  const explanation = await explainClause(user.id, clause, document_type || "Agreement");
  return NextResponse.json({ explanation });
}
