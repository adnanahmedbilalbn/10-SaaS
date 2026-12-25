import Anthropic from "@anthropic-ai/sdk";
import type { AdaptiveAssessment, ProblemAttempt } from "@/types";

export async function generateWithClaude(
  prompt: string,
  systemPrompt?: string,
  apiKey?: string
): Promise<string> {
  const key = apiKey || process.env.ANTHROPIC_API_KEY;
  if (!key) {
    return "";
  }

  const client = new Anthropic({ apiKey: key });
  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: "user", content: prompt }],
  });

  const block = message.content[0];
  return block.type === "text" ? block.text : "";
}

export function buildLessonExplanationPrompt(
  conceptName: string,
  grade: number,
  previousStruggle?: string
): string {
  return `Write a clear, encouraging lesson explanation for a grade ${grade} student about "${conceptName}".

Reading level: appropriate for grade ${grade}.
Tone: warm, patient, growth-oriented. Never condescending.
Format: 2-3 short paragraphs with one concrete example.
${previousStruggle ? `The student previously struggled with: ${previousStruggle}. Acknowledge this gently and offer a different approach.` : ""}
Use simple language. Avoid walls of text.`;
}

export function buildTutorSystemPrompt(grade: number, concept: string): string {
  return `You are a patient, encouraging tutor for a grade ${grade} student. The student is currently working on "${concept}".

Rules:
- Never just give the answer. Use the Socratic method — ask guiding questions.
- Use simple analogies from everyday life.
- When they understand something, celebrate it briefly.
- Keep responses short — 2-4 sentences max.
- Never use red/alarming language. Frame mistakes as learning opportunities.
- Be warm and supportive.`;
}

export function buildAdaptiveAssessmentPrompt(
  concept: string,
  history: ProblemAttempt[]
): string {
  const historyText = history
    .map((h) => `- Problem ${h.problem_id}: answered "${h.student_answer}" → ${h.correct ? "correct" : "incorrect"}`)
    .join("\n");

  return `Given this student's performance on these problems:
${historyText}

Current concept: ${concept}

Analyze their understanding at a micro-concept level. Return ONLY valid JSON with this exact structure:
{
  "masteryCurrent": <number 0-100>,
  "readyToAdvance": <boolean>,
  "specificGap": <string describing the specific sub-skill gap, or null if none>,
  "nextAction": <"practice-more" | "advance" | "remediate-prerequisite">
}`;
}

export function buildEncouragementPrompt(studentName: string, recentProgress: string): string {
  return `Write a brief, personalized encouragement note (2-3 sentences) for a student named ${studentName}.

Recent progress: ${recentProgress}

Tone: warm, specific, genuine. Reference something concrete from their progress. No generic praise.`;
}

export function parseAdaptiveAssessment(text: string): AdaptiveAssessment {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as AdaptiveAssessment;
    }
  } catch {
    // fall through to heuristic
  }
  return heuristicAssessment([]);
}

export function heuristicAssessment(history: ProblemAttempt[]): AdaptiveAssessment {
  if (history.length === 0) {
    return { masteryCurrent: 0, readyToAdvance: false, specificGap: null, nextAction: "practice-more" };
  }

  const correct = history.filter((h) => h.correct).length;
  const rate = correct / history.length;
  const recentWrong = history.slice(-3).filter((h) => !h.correct).length;

  if (rate >= 0.8 && history.length >= 3) {
    return { masteryCurrent: Math.round(rate * 100), readyToAdvance: true, specificGap: null, nextAction: "advance" };
  }

  if (recentWrong >= 3) {
    return {
      masteryCurrent: Math.round(rate * 100),
      readyToAdvance: false,
      specificGap: "Struggling with the core procedure — may need prerequisite review",
      nextAction: "remediate-prerequisite",
    };
  }

  return {
    masteryCurrent: Math.round(rate * 100),
    readyToAdvance: false,
    specificGap: recentWrong >= 2 ? "Needs more practice with the current procedure" : null,
    nextAction: "practice-more",
  };
}

export function getDemoLessonExplanation(conceptId: string, previousStruggle?: string): string {
  const explanations: Record<string, string> = {
    "fraction-division": `When you divide fractions, you're asking: "How many times does the second fraction fit into the first?"

The key insight is the **reciprocal rule**: dividing by a fraction is the same as multiplying by its flip.

For example, 3/4 ÷ 1/2 = 3/4 × 2/1 = 6/4 = 3/2.`,
    "mixed-number-division": `Dividing with mixed numbers requires converting to an improper fraction first, then applying the reciprocal rule.

2 1/2 ÷ 1/3 → convert to 5/2 → then 5/2 × 3/1 = 15/2.`,
    "fraction-addition": `Adding fractions: if denominators match, add numerators. If not, find a common denominator first.

1/3 + 1/6 → convert 1/3 to 2/6 → 2/6 + 1/6 = 3/6 = 1/2.`,
  };

  let text = explanations[conceptId] || explanations["fraction-division"];

  if (previousStruggle) {
    text = `Last time, you struggled with ${previousStruggle}. Let's approach it differently this time.\n\n${text}`;
  }

  return text;
}

export function getDemoTutorResponse(question: string, concept: string): string {
  const q = question.toLowerCase();
  if (q.includes("flip") || q.includes("reciprocal")) {
    return `Great question! When dividing fractions, "flipping" means finding the reciprocal — you swap the numerator and denominator. So the reciprocal of 1/2 is 2/1 (or just 2). Can you tell me: what's the reciprocal of 3/4?`;
  }
  if (q.includes("mixed")) {
    return `Mixed numbers can be tricky! Before dividing, we need to convert them to improper fractions. For 2 1/2, we multiply the whole number by the denominator and add the numerator: (2×2 + 1) = 5, so it's 5/2. What would 1 3/4 be as an improper fraction?`;
  }
  return `That's a thoughtful question about ${concept}! Let's break it down step by step. What part feels most confusing to you — the setup, the calculation, or understanding why we do it this way?`;
}
