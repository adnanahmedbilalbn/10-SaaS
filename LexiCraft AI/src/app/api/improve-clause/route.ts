import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { improveClause, draftNewClause } from "@/lib/claude";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { clause, improvement, document_type, custom_instruction, jurisdiction } = await request.json();

  if (improvement === "custom" && custom_instruction) {
    const newClause = await draftNewClause(
      user.id,
      custom_instruction,
      document_type || "Agreement",
      jurisdiction || "California"
    );
    return NextResponse.json({ clause: newClause });
  }

  if (!clause) return NextResponse.json({ error: "Clause text required" }, { status: 400 });

  const improved = await improveClause(
    user.id,
    clause,
    improvement || "stronger",
    document_type || "Agreement",
    custom_instruction
  );

  return NextResponse.json({ clause: improved });
}
