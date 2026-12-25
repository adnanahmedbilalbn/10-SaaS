import Anthropic from "@anthropic-ai/sdk";

export async function generateWithClaude(
  prompt: string,
  apiKey?: string
): Promise<string> {
  const key = apiKey || process.env.ANTHROPIC_API_KEY;
  if (!key) {
    return "[Demo mode — add ANTHROPIC_API_KEY for live AI generation]";
  }

  const client = new Anthropic({ apiKey: key });
  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const block = message.content[0];
  return block.type === "text" ? block.text : "";
}

export function buildOutreachPrompt(
  candidateName: string,
  role: string,
  company: string,
  githubSummary: string,
  careerSummary: string,
  researchSummary: string
): string {
  return `Write a personalized recruiting outreach email to ${candidateName} for a ${role} position at ${company}.

What we know about them from public data:
- GitHub: ${githubSummary || "N/A"}
- Career: ${careerSummary}
- Research/Publications: ${researchSummary || "N/A"}

Rules:
- Reference ONE specific, real thing from their public work — a project, paper, or contribution
- Be specific: 'I noticed your work on [specific project]' not 'I saw your GitHub'
- Never use 'I hope this finds you well'
- Explain WHY this role is relevant to their specific background
- 3-4 sentences max. Short wins.
- End with a specific, easy question — not 'are you open to opportunities?'
- Return ONLY the email body text, no subject line.`;
}
