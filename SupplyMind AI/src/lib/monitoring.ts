import { getEffectiveApiKey } from "@/lib/db";

export async function fetchCountryNews(userId: string, country: string): Promise<{ title: string; source: string; publishedAt: string }[]> {
  const key = await getEffectiveApiKey(userId, "newsapi_key");
  if (!key) return [];

  try {
    const res = await fetch(
      `https://newsapi.org/v2/everything?q=${encodeURIComponent(country + " supply chain")}&sortBy=publishedAt&pageSize=5&apiKey=${key}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.articles || []).map((a: { title: string; source: { name: string }; publishedAt: string }) => ({
      title: a.title,
      source: a.source.name,
      publishedAt: a.publishedAt,
    }));
  } catch {
    return [];
  }
}

export async function fetchWeather(lat: number, lng: number): Promise<{ alerts: string[]; forecast: string }> {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=weathercode,temperature_2m_max,precipitation_sum&timezone=auto&forecast_days=7`
    );
    if (!res.ok) return { alerts: [], forecast: "Weather data unavailable" };
    const data = await res.json();
    const codes = data.daily?.weathercode || [];
    const alerts: string[] = [];
    if (codes.some((c: number) => c >= 95)) alerts.push("Thunderstorm warning in forecast");
    if (codes.some((c: number) => c >= 80 && c < 95)) alerts.push("Heavy precipitation expected");
    const maxTemp = Math.max(...(data.daily?.temperature_2m_max || [0]));
    return {
      alerts,
      forecast: `7-day forecast: max temp ${maxTemp}°C, ${alerts.length ? alerts.join("; ") : "No severe weather alerts"}`,
    };
  } catch {
    return { alerts: [], forecast: "Weather data unavailable" };
  }
}

export async function sendSlackAlert(userId: string, message: string): Promise<boolean> {
  const webhook = await getEffectiveApiKey(userId, "slack_webhook_url");
  if (!webhook) return false;

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: `🚨 *SupplyMind Alert*\n${message}`,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
