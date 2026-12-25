import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getIntelligenceData } from "@/lib/db";
import { MOCK_RANKINGS, MOCK_COMPETITORS, MOCK_NEIGHBORHOOD } from "@/lib/mock-data";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const data = await getIntelligenceData(auth.user.id);
  return NextResponse.json(
    data ?? {
      rankings: MOCK_RANKINGS,
      competitors: MOCK_COMPETITORS,
      neighborhood: MOCK_NEIGHBORHOOD,
    }
  );
}
