import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import {
  getSupplier,
  getSupplierRiskSignals,
  getMockAIAnalysis,
  deleteSupplier,
} from "@/lib/db";
import { analyzeSupplierRisk } from "@/lib/claude";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const supplier = await getSupplier(user.id, params.id);
  if (!supplier) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const signals = getSupplierRiskSignals(supplier);
  const aiResult = await analyzeSupplierRisk(user.id, supplier, signals);
  const analysis = aiResult || getMockAIAnalysis(supplier);

  return NextResponse.json({ supplier, signals, analysis });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const deleted = await deleteSupplier(user.id, params.id);
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
