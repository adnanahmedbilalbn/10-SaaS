import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getSupplier, getMockAlternatives, getMockAIAnalysis } from "@/lib/db";
import { searchAlternatives } from "@/lib/perplexity";

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const supplier = await getSupplier(user.id, params.id);
  if (!supplier) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const analysis = getMockAIAnalysis(supplier);
  const aiAlternatives = await searchAlternatives(user.id, supplier, analysis.alternative_criteria);
  const alternatives = aiAlternatives || getMockAlternatives(supplier);

  return NextResponse.json({ alternatives });
}
