"use client";

import { useEffect, useState } from "react";
import type { WeatherTrigger } from "@/types";
import { CloudRain, Sun, Snowflake } from "lucide-react";

const icons: Record<string, typeof CloudRain> = {
  Rain: CloudRain,
  Temp: Sun,
  Snow: Snowflake,
  Clear: Sun,
};

export function WeatherTriggers() {
  const [triggers, setTriggers] = useState<WeatherTrigger[]>([]);

  useEffect(() => {
    fetch("/api/campaigns")
      .then((r) => r.json())
      .then((data) => {
        if (data.weather_triggers) setTriggers(data.weather_triggers);
      })
      .catch(() => setTriggers([]));
  }, []);

  function toggle(id: string) {
    setTriggers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t))
    );
  }

  return (
    <div className="business-card">
      <h2 className="font-display text-lg font-semibold text-text">Weather Triggers</h2>
      <p className="mt-1 text-sm text-muted">Pre-built automations that respond to local weather</p>

      <div className="mt-4 space-y-3">
        {triggers.map((trigger) => {
          const Icon = icons[trigger.condition.split(" ")[0]] || CloudRain;
          return (
            <div key={trigger.id} className="flex items-center justify-between rounded-card border border-border bg-dusk p-4">
              <div className="flex items-start gap-3">
                <Icon size={18} className="mt-0.5 shrink-0 text-amber" />
                <div>
                  <h3 className="text-sm font-semibold text-text">{trigger.name}</h3>
                  <p className="text-xs text-muted">{trigger.condition} → {trigger.action}</p>
                </div>
              </div>
              <button
                onClick={() => toggle(trigger.id)}
                className={trigger.enabled ? "toggle-on" : "toggle-off"}
                aria-label={`Toggle ${trigger.name}`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-text transition-transform ${
                    trigger.enabled ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
