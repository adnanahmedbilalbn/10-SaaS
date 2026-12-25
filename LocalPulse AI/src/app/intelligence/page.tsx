"use client";

import { AppLayout } from "@/components/AppLayout";
import { SeoRankings } from "@/components/intelligence/SeoRankings";
import { CompetitorMonitor } from "@/components/intelligence/CompetitorMonitor";
import { NeighborhoodIntel } from "@/components/intelligence/NeighborhoodIntel";

export default function IntelligencePage() {
  return (
    <AppLayout>
      <div className="p-4 md:p-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-bold text-text">Local Intelligence</h1>
          <p className="mt-1 text-muted">
            SEO rankings, competitor activity, and neighborhood insights — all in one place.
          </p>
        </div>

        <div className="space-y-6">
          <SeoRankings />
          <CompetitorMonitor />
          <NeighborhoodIntel />
        </div>
      </div>
    </AppLayout>
  );
}
