import { NextResponse } from "next/server";
import { getSessionUser, canCreateDocument } from "@/lib/auth/session";
import { saveDocument } from "@/lib/db";
import { generateDocument } from "@/lib/claude";
import type { LegalDocument } from "@/types";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!canCreateDocument(user)) {
    return NextResponse.json(
      { error: "Document limit reached. Upgrade your plan to create more documents." },
      { status: 403 }
    );
  }

  const { type_id, type, answers } = await request.json();
  const jurisdiction = (answers.jurisdiction as string) || "California";

  const { sections, risk_flags } = await generateDocument(user.id, type, jurisdiction, answers);

  const docName = `${type}${answers.disclosure_type ? ` — ${answers.disclosure_type}` : ""}`;

  const document: LegalDocument = {
    id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    user_id: user.id,
    name: docName,
    type,
    type_id,
    jurisdiction,
    status: "draft",
    sections,
    interview_answers: answers,
    risk_flags,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    signed_at: null,
    signers: [],
  };

  await saveDocument(user.id, document);
  return NextResponse.json({ document });
}
