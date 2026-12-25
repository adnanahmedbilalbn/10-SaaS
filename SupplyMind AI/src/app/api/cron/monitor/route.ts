import { NextResponse } from "next/server";
import {
  getMonitoringUsers,
  getUserSuppliers,
  addRiskEvent,
  getAlertConfig,
} from "@/lib/db";
import { fetchCountryNews, fetchWeather, sendSlackAlert } from "@/lib/monitoring";
import { sendRiskAlertEmail } from "@/lib/auth/email";
import type { RiskEvent } from "@/types";

async function monitorUser(userId: string, email: string): Promise<number> {
  const suppliers = await getUserSuppliers(userId);
  const config = await getAlertConfig(userId);
  let eventsCreated = 0;

  for (const supplier of suppliers) {
    if (supplier.status !== "monitoring") continue;

    const news = await fetchCountryNews(userId, supplier.country);
    const weather = await fetchWeather(supplier.lat, supplier.lng);

    if (news.length > 0 && config.news_events) {
      const event: RiskEvent = {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        user_id: userId,
        supplier_id: supplier.id,
        supplier_name: supplier.name,
        type: "geopolitical",
        severity: "medium",
        title: news[0].title,
        description: `Source: ${news[0].source}`,
        timestamp: new Date().toISOString(),
      };
      await addRiskEvent(userId, event);
      eventsCreated++;

      if (config.notify_email) await sendRiskAlertEmail(email, supplier.name, "News Event", "medium");
      if (config.notify_slack) await sendSlackAlert(userId, `${supplier.name}: ${news[0].title}`);
    }

    if (weather.alerts.length > 0) {
      const event: RiskEvent = {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        user_id: userId,
        supplier_id: supplier.id,
        supplier_name: supplier.name,
        type: "weather",
        severity: "medium",
        title: weather.alerts[0],
        description: weather.forecast,
        timestamp: new Date().toISOString(),
      };
      await addRiskEvent(userId, event);
      eventsCreated++;
    }
  }

  return eventsCreated;
}

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json({ error: "CRON_SECRET not configured" }, { status: 500 });
  }

  if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await getMonitoringUsers();
  if (users.length === 0) {
    return NextResponse.json({ ok: true, results: [], message: "No users to monitor" });
  }

  const results: { userId: string; eventsCreated: number }[] = [];

  for (const { id, email } of users) {
    const eventsCreated = await monitorUser(id, email);
    results.push({ userId: id, eventsCreated });
  }

  return NextResponse.json({ ok: true, results });
}
