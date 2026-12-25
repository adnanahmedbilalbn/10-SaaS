import Anthropic from "@anthropic-ai/sdk";
import { getEffectiveApiKey } from "@/lib/db";
import type { IntakeAnswers, NarrativeSection, InvestorMatch } from "@/types";

async function getClient(userId: string) {
  const key = await getEffectiveApiKey(userId, "anthropic_key");
  if (!key) return null;
  return new Anthropic({ apiKey: key });
}

export async function generateNarrative(
  userId: string,
  intake: IntakeAnswers
): Promise<NarrativeSection[] | null> {
  const client = await getClient(userId);
  if (!client) return null;

  const prompt = `Generate an investor-ready narrative for this startup:

Company: ${intake.company_name} — ${intake.one_liner}
Problem: ${intake.problem}
Solution: ${intake.solution}
Market: ${intake.market_size}
Business Model: ${intake.business_model}
Traction: ${intake.traction}
Team: ${intake.team}
Funding Ask: ${intake.funding_round}
Competitive Landscape: ${intake.competitive_landscape}
Unfair Advantage: ${intake.unfair_advantage}

Return JSON array with 7 sections, each with id, title, content:
- problem (investor-framing: market pain)
- solution (why now, why you, why this approach)
- market (TAM with sources, serviceable market, beachhead)
- business_model (clear, simple, defensible)
- traction (frame best metrics first)
- team (background as unfair advantage)
- ask (use of funds)

Respond ONLY with valid JSON array, no markdown.`;

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
    });
    const text = response.content[0].type === "text" ? response.content[0].text : "";
    return JSON.parse(text) as NarrativeSection[];
  } catch {
    return null;
  }
}

export async function regenerateSection(
  userId: string,
  section: NarrativeSection,
  direction: "bolder" | "conservative" | "specific"
): Promise<string | null> {
  const client = await getClient(userId);
  if (!client) return null;

  const prompt = `Rewrite this investor narrative section to be more ${direction}:

Title: ${section.title}
Current content: ${section.content}

Return ONLY the rewritten content text, no JSON or markdown.`;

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

export async function critiqueSection(
  userId: string,
  section: NarrativeSection
): Promise<string | null> {
  const client = await getClient(userId);
  if (!client) return null;

  const prompt = `You are a senior VC partner reviewing this pitch narrative section. Provide constructive critique as a VC would in a partner meeting:

Section: ${section.title}
Content: ${section.content}

Be direct and specific. What would make you pass? What would make you lean in? 3-4 paragraphs.`;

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

export async function scoreInvestorMatch(
  userId: string,
  intake: IntakeAnswers,
  investor: { name: string; fund: string; public_statements: string[]; recent_investments: string[] }
): Promise<{ score: number; reasons: string[] } | null> {
  const client = await getClient(userId);
  if (!client) return null;

  const prompt = `Score this investor match for a startup raising ${intake.stage}:

Startup: ${intake.company_name} — ${intake.one_liner}
Stage: ${intake.stage}, Geography: ${intake.geography}, Sector focus from intake

Investor: ${investor.name} at ${investor.fund}
Recent investments: ${investor.recent_investments.join(", ")}
Public statements: ${investor.public_statements.join("; ")}

Return JSON: { "score": 0-100, "reasons": ["reason1", "reason2", "reason3"] }
Respond ONLY with valid JSON.`;

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    });
    const text = response.content[0].type === "text" ? response.content[0].text : "";
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function generateColdEmail(
  userId: string,
  founderName: string,
  companyName: string,
  oneLiner: string,
  investor: InvestorMatch
): Promise<string | null> {
  const client = await getClient(userId);
  if (!client) return null;

  const prompt = `Write a cold fundraising email from ${founderName} to ${investor.name} at ${investor.fund}.

Company: ${companyName} — ${oneLiner}
Reference their fund's stated thesis and a specific company in their portfolio: ${investor.recent_investments[0] || "N/A"}
Reference something they've said publicly: "${investor.public_statements[0] || ""}"

Rules:
- 150 words max
- Never use "I hope this finds you well"
- Lead with a specific connection to their work
- End with a clear ask for 15 minutes

Return ONLY the email body text.`;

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

export async function generateQAAnswer(
  userId: string,
  question: string,
  intake: IntakeAnswers
): Promise<string | null> {
  const client = await getClient(userId);
  if (!client) return null;

  const prompt = `Answer this VC question based on the company profile:

Question: ${question}
Company: ${intake.company_name} — ${intake.one_liner}
Problem: ${intake.problem}
Solution: ${intake.solution}
Traction: ${intake.traction}
Team: ${intake.team}
Competitive: ${intake.competitive_landscape}
Advantage: ${intake.unfair_advantage}

Write a confident, specific answer a founder would give in a pitch meeting. 2-3 paragraphs.`;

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

export async function generateInvestorQuestions(
  userId: string,
  investor: InvestorMatch,
  intake: IntakeAnswers
): Promise<string[] | null> {
  const client = await getClient(userId);
  if (!client) return null;

  const prompt = `Based on ${investor.name}'s public statements and portfolio (${investor.recent_investments.join(", ")}), generate 5 specific questions they would likely ask ${intake.company_name} in a first meeting.

Public statements: ${investor.public_statements.join("; ")}

Return JSON array of 5 question strings. Respond ONLY with valid JSON.`;

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    });
    const text = response.content[0].type === "text" ? response.content[0].text : "";
    return JSON.parse(text) as string[];
  } catch {
    return null;
  }
}
