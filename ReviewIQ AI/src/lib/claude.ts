import Anthropic from "@anthropic-ai/sdk";
import { getEffectiveApiKey } from "@/lib/db";
import type { Review } from "@/types";

async function getClient(userId: string) {
  const key = await getEffectiveApiKey(userId, "anthropic_key");
  if (!key) return null;
  return new Anthropic({ apiKey: key });
}

export async function generateReviewResponse(
  userId: string,
  review: Review,
  appName: string
): Promise<string | null> {
  const client = await getClient(userId);
  if (!client) return null;

  const tone = review.rating <= 2 ? "apologetic" : review.rating <= 3 ? "professional" : "warm";

  const prompt = `Write a professional, empathetic app store response to this ${review.rating}-star review:
"${review.text}"
App: ${appName}
Tone: ${tone}
Rules: acknowledge specific feedback, never be defensive, include concrete next step if negative, keep under 150 words.`;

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

export async function generateRoadmapBrief(
  userId: string,
  clusters: { name: string; review_count: number; sample_quote: string }[]
): Promise<string | null> {
  const client = await getClient(userId);
  if (!client) return null;

  const prompt = `Based on these review topic clusters, write a concise product roadmap brief (3 paragraphs):
${JSON.stringify(clusters.slice(0, 10))}

Focus on: top feature requests, critical bugs, and competitive insights. Be specific and actionable for a product manager.`;

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });
    return response.content[0].type === "text" ? response.content[0].text : null;
  } catch {
    return null;
  }
}
