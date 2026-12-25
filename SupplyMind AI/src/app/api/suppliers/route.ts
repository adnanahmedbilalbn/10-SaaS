import { NextResponse } from "next/server";
import { requireAuthUser, canAddSupplier } from "@/lib/auth/session";
import {
  getUserSuppliers,
  saveSupplier,
  getDashboardMetrics,
  getUserRiskEvents,
  scoreToLevel,
} from "@/lib/db";
import { COUNTRY_COORDS } from "@/lib/mock-data";
import type { Supplier } from "@/types";

export async function GET(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const { searchParams } = new URL(request.url);
  if (searchParams.get("events") === "true") {
    const events = await getUserRiskEvents(user.id);
    return NextResponse.json({ events });
  }

  const suppliers = await getUserSuppliers(user.id);
  const metrics = await getDashboardMetrics(user.id);
  return NextResponse.json({ suppliers, metrics });
}

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const data = await request.json();
  const suppliers = await getUserSuppliers(user.id);

  if (!canAddSupplier(user, suppliers.length)) {
    return NextResponse.json({ error: "Supplier limit reached. Upgrade your plan." }, { status: 403 });
  }

  const coords = COUNTRY_COORDS[data.country] || { lat: 20, lng: 0 };
  const riskScore = Math.floor(Math.random() * 40) + 20;

  const supplier: Supplier = {
    id: `sup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    user_id: user.id,
    name: data.name,
    country: data.country,
    city: data.city || data.country,
    category: data.category,
    spend_percent: data.spend_percent || 10,
    lead_time_weeks: data.lead_time_weeks || 4,
    has_alternative: data.has_alternative || false,
    criticality: data.criticality || 3,
    risk_score: riskScore,
    risk_level: scoreToLevel(riskScore),
    lat: coords.lat + (Math.random() - 0.5) * 5,
    lng: coords.lng + (Math.random() - 0.5) * 5,
    status: "monitoring",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  await saveSupplier(user.id, supplier);
  return NextResponse.json({ supplier, total: suppliers.length + 1 });
}
