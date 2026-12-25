"use client";

import { AppLayout } from "@/components/AppLayout";
import { WeatherTriggers } from "@/components/campaigns/WeatherTriggers";
import { SmsCampaigns } from "@/components/campaigns/SmsCampaigns";
import { WeeklyEmail } from "@/components/campaigns/WeeklyEmail";

export default function CampaignsPage() {
  return (
    <AppLayout>
      <div className="p-4 md:p-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-bold text-text">Campaign Builder</h1>
          <p className="mt-1 text-muted">
            Weather-triggered automations, SMS campaigns, and weekly performance emails.
          </p>
        </div>

        <div className="space-y-6">
          <WeatherTriggers />
          <SmsCampaigns />
          <WeeklyEmail />
        </div>
      </div>
    </AppLayout>
  );
}
