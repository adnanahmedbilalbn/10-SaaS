"use client";

import type { WeatherData } from "@/types";
import { CloudRain, Sun, Cloud, Snowflake } from "lucide-react";

const icons = {
  rain: CloudRain,
  sun: Sun,
  cloud: Cloud,
  snow: Snowflake,
};

export function WeatherWidget({ weather }: { weather: WeatherData }) {
  const Icon = icons[weather.icon];

  return (
    <div className="business-card max-w-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-amber/10">
          <Icon className="h-5 w-5 text-amber" />
        </div>
        <div>
          <div className="text-sm font-semibold text-text">
            {weather.condition} · {weather.temp}°F
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted">{weather.suggestion}</p>
          {weather.campaign_ready && (
            <button className="btn-primary mt-3 py-1.5 text-xs">Post Now</button>
          )}
        </div>
      </div>
    </div>
  );
}
