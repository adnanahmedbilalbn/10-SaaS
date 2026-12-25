import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getCampaignData } from "@/lib/db";
import { MOCK_WEATHER_TRIGGERS, MOCK_SMS_CAMPAIGNS } from "@/lib/mock-data";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const data = await getCampaignData(auth.user.id);
  return NextResponse.json(
    data ?? {
      weather_triggers: MOCK_WEATHER_TRIGGERS,
      sms_campaigns: MOCK_SMS_CAMPAIGNS,
    }
  );
}
