import { NextResponse } from "next/server";
import { requireAuthUser, canAddSupplier } from "@/lib/auth/session";
import { getUserSuppliers, saveSupplier, scoreToLevel } from "@/lib/db";
import { COUNTRY_COORDS } from "@/lib/mock-data";
import type { Supplier } from "@/types";

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const csv = await request.text();
  const lines = csv.trim().split("\n").slice(1);
  let imported = 0;
  const suppliers = await getUserSuppliers(user.id);

  for (const line of lines) {
    if (!canAddSupplier(user, suppliers.length + imported)) break;

    const [name, country, city, category, spend, leadTime, hasAlt, criticality] = line
      .split(",")
      .map((s) => s.trim());
    if (!name || !country) continue;

    const coords = COUNTRY_COORDS[country] || { lat: 20, lng: 0 };
    const riskScore = Math.floor(Math.random() * 40) + 20;

    const supplier: Supplier = {
      id: `sup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      user_id: user.id,
      name,
      country,
      city: city || country,
      category: category || "General",
      spend_percent: parseInt(spend) || 10,
      lead_time_weeks: parseInt(leadTime) || 4,
      has_alternative: hasAlt?.toLowerCase() === "yes",
      criticality: (parseInt(criticality) || 3) as 1 | 2 | 3 | 4 | 5,
      risk_score: riskScore,
      risk_level: scoreToLevel(riskScore),
      lat: coords.lat + (Math.random() - 0.5) * 5,
      lng: coords.lng + (Math.random() - 0.5) * 5,
      status: "monitoring",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await saveSupplier(user.id, supplier);
    imported++;
  }

  return NextResponse.json({ imported, total: suppliers.length + imported });
}
