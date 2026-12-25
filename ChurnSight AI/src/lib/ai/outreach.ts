import Anthropic from "@anthropic-ai/sdk";
import type { Account, SessionUser } from "@/types";

export function buildTemplateEmail(account: Account, user: SessionUser) {
  const subject = `Quick question about ${account.company}'s workflow`;
  const body = `Hi ${account.company} team,

I noticed your team hasn't been as active on ChurnSight lately — specifically around ${account.features_used[0] || "core features"}. I wanted to check in and see if there's anything we can help with.

${account.open_tickets > 0 ? `I also see you have ${account.open_tickets} open support ticket(s) — our team is ready to prioritize those.` : ""}

Would you have 15 minutes this week for a quick call? I'd love to make sure you're getting the most value from your ${account.plan} plan.

Best,
${user.full_name}
Customer Success | ChurnSight AI`;

  return { subject, body, source: "template" as const };
}

export async function generateOutreachEmail(
  account: Account,
  user: SessionUser,
  apiKey?: string
) {
  const key = apiKey || process.env.ANTHROPIC_API_KEY;
  if (!key) return buildTemplateEmail(account, user);

  try {
    const client = new Anthropic({ apiKey: key });
    const prompt = `Write a concise, warm customer success outreach email to prevent churn.

Account: ${account.company}
MRR: $${account.mrr}
Plan: ${account.plan}
Churn risk: ${account.risk_score}%
Health score: ${account.health_score}/100
Days since last login: ${account.days_since_login}
Open support tickets: ${account.open_tickets}
Features used: ${account.features_used.join(", ") || "none"}
Diagnosis: ${(account.diagnosis || []).join("; ") || "usage decline"}
Sender name: ${user.full_name}

Return JSON only with keys "subject" and "body". Keep body under 180 words.`;

    const message = await client.messages.create({
      model: "claude-3-5-haiku-20241022",
      max_tokens: 600,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return buildTemplateEmail(account, user);

    const parsed = JSON.parse(jsonMatch[0]) as { subject?: string; body?: string };
    if (!parsed.subject || !parsed.body) return buildTemplateEmail(account, user);

    return { subject: parsed.subject, body: parsed.body, source: "claude" as const };
  } catch (error) {
    console.error("[ChurnSight] Claude email generation failed:", error);
    return buildTemplateEmail(account, user);
  }
}
