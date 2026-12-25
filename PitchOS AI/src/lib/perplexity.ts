import { getEffectiveApiKey } from "@/lib/db";

export async function researchInvestor(
  userId: string,
  investorName: string,
  fundName: string
): Promise<{ statements: string[]; investments: string[] } | null> {
  const key = await getEffectiveApiKey(userId, "perplexity_key");
  if (!key) return null;

  try {
    const res = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "sonar",
        messages: [
          {
            role: "user",
            content: `Research ${investorName} at ${fundName}. Return JSON with:
- statements: array of 2-3 things they've said publicly about what they look for in investments
- investments: array of 3 recent relevant investments with amounts

Respond ONLY with valid JSON.`,
          },
        ],
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    return JSON.parse(jsonMatch[0]);
  } catch {
    return null;
  }
}
