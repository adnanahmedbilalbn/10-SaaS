import Anthropic from "@anthropic-ai/sdk";
import { getEffectiveApiKey } from "@/lib/db";
import type { AIAnalysis, Supplier } from "@/types";

async function getClient(userId: string) {
  const key = await getEffectiveApiKey(userId, "anthropic_key");
  if (!key) return null;
  return new Anthropic({ apiKey: key });
}

export async function analyzeSupplierRisk(
  userId: string,
  supplier: Supplier,
  signals: Record<string, { title: string; detail: string; severity: string }[]>
): Promise<AIAnalysis | null> {
  const client = await getClient(userId);
  if (!client) return null;

  const prompt = `Given these risk signals for ${supplier.name} in ${supplier.city}, ${supplier.country}:
Geopolitical events: ${JSON.stringify(signals.geopolitical || [])}
Weather events: ${JSON.stringify(signals.weather || [])}
Logistics disruptions: ${JSON.stringify(signals.logistics || [])}
Financial signals: ${JSON.stringify(signals.financial || [])}

Provide a JSON response with:
- overall: "high" | "medium" | "low"
- reasoning: 2 sentences
- critical_factor: string
- disruption_30d: percentage range string
- disruption_60d: percentage range string
- disruption_90d: percentage range string
- mitigations: array of 3-4 specific actionable items
- alternative_criteria: string describing ideal alternative supplier profile

Respond ONLY with valid JSON, no markdown.`;

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const text = response.content[0].type === "text" ? response.content[0].text : "";
    return JSON.parse(text) as AIAnalysis;
  } catch {
    return null;
  }
}

export async function generateBriefingSummary(
  userId: string,
  events: { supplier_name: string; title: string; severity: string }[],
  metrics: { overallRiskScore: number; highRiskSuppliers: number }
): Promise<string | null> {
  const client = await getClient(userId);
  if (!client) return null;

  const prompt = `Write a 2-paragraph executive summary for a daily supply chain risk briefing.
Overall risk score: ${metrics.overallRiskScore}/100
High risk suppliers: ${metrics.highRiskSuppliers}
Recent events: ${JSON.stringify(events.slice(0, 10))}

Write professionally for a COO audience. Be specific and actionable.`;

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    });
    return response.content[0].type === "text" ? response.content[0].text : null;
  } catch {
    return null;
  }
}
