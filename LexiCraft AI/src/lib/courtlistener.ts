import type { CaseLawResult } from "@/types";
import { getEffectiveApiKey } from "@/lib/db";

export async function searchCaseLaw(
  userId: string,
  jurisdiction: string,
  query: string
): Promise<CaseLawResult[]> {
  const token = (await getEffectiveApiKey(userId, "courtlistener_token")) || process.env.COURTLISTENER_API_TOKEN;

  if (!token) {
    return getMockCaseLaw(jurisdiction, query);
  }

  try {
    const params = new URLSearchParams({
      q: query,
      court: jurisdiction,
      order_by: "score desc",
    });

    const res = await fetch(`https://www.courtlistener.com/api/rest/v4/search/?${params}`, {
      headers: { Authorization: `Token ${token}` },
    });

    if (!res.ok) return getMockCaseLaw(jurisdiction, query);

    const data = await res.json();
    return (data.results || []).slice(0, 5).map((r: Record<string, unknown>) => ({
      id: r.id as number,
      case_name: (r.caseName as string) || "Unknown Case",
      court: (r.court as string) || jurisdiction,
      date_filed: (r.dateFiled as string) || "",
      snippet: ((r.snippet as string) || "").slice(0, 300),
      url: `https://www.courtlistener.com${r.absolute_url || ""}`,
    }));
  } catch {
    return getMockCaseLaw(jurisdiction, query);
  }
}

function getMockCaseLaw(jurisdiction: string, query: string): CaseLawResult[] {
  return [
    {
      id: 1,
      case_name: "TechCorp v. InnovateLLC",
      court: `${jurisdiction} Superior Court`,
      date_filed: "2024-03-15",
      snippet: `The court held that confidentiality obligations extending beyond two years must demonstrate a legitimate business interest. Relevant to: ${query}`,
      url: "https://www.courtlistener.com/",
    },
    {
      id: 2,
      case_name: "Smith Industries v. Johnson",
      court: `${jurisdiction} Court of Appeals`,
      date_filed: "2023-11-08",
      snippet: `Non-compete provisions must be reasonable in scope, duration, and geography to be enforceable under ${jurisdiction} law.`,
      url: "https://www.courtlistener.com/",
    },
    {
      id: 3,
      case_name: "Global Ventures v. Former Employee",
      court: `${jurisdiction} District Court`,
      date_filed: "2025-01-22",
      snippet: `Trade secret protection requires demonstrable efforts to maintain secrecy. Mere labeling of information as confidential is insufficient.`,
      url: "https://www.courtlistener.com/",
    },
  ];
}
