import { getEffectiveApiKey } from "@/lib/db";
import type { AlternativeSupplier, Supplier } from "@/types";

export async function searchAlternatives(
  userId: string,
  supplier: Supplier,
  criteria: string
): Promise<AlternativeSupplier[] | null> {
  const key = await getEffectiveApiKey(userId, "perplexity_key");
  if (!key) return null;

  const query = `Find 3-5 alternative suppliers for ${supplier.category} similar to ${supplier.name} in ${supplier.country}. 
Search criteria: ${criteria}
Prefer suppliers in Vietnam, Malaysia, Thailand with lower geopolitical risk.
For each supplier provide: name, country, estimated lead time weeks, key capabilities, why relevant, certifications.
Respond as JSON array with fields: name, country, lead_time_weeks, capabilities (array), relevance, certifications (array).`;

  try {
    const res = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "sonar",
        messages: [{ role: "user", content: query }],
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || "";
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return null;
    return JSON.parse(jsonMatch[0]) as AlternativeSupplier[];
  } catch {
    return null;
  }
}

export async function fetchSupplierNews(
  userId: string,
  supplierName: string,
  country: string
): Promise<{ title: string; source: string; date: string }[]> {
  const key = await getEffectiveApiKey(userId, "perplexity_key");
  if (!key) return [];

  try {
    const res = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "sonar",
        messages: [{
          role: "user",
          content: `Latest news about ${supplierName} or supply chain risks in ${country} from the last 7 days. Return JSON array: [{title, source, date}]`,
        }],
      }),
    });

    if (!res.ok) return [];
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || "";
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];
    return JSON.parse(jsonMatch[0]);
  } catch {
    return [];
  }
}
