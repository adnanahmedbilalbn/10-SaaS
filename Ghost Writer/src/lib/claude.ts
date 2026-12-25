import Anthropic from "@anthropic-ai/sdk";
import type { ToneAdjustment, VoiceInterviewAnswers, VoiceProfile } from "@/types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "",
});

const MODEL = "claude-sonnet-4-20250514";

export async function analyzeVoiceProfile(
  answers: VoiceInterviewAnswers,
  context: { industry: string; target_audience: string; content_goals: string }
): Promise<VoiceProfile> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return getMockVoiceProfile(answers, context);
  }

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system:
      "You are building a comprehensive voice profile for a ghostwriter. Analyze these answers and extract: vocabulary complexity (simple/moderate/complex), sentence length preference (short punchy/medium flowing/long analytical), formality level (casual/professional/authoritative), rhetorical devices used (questions/lists/anecdotes/data), opinion strength (bold/measured/diplomatic), emotional range (passionate/neutral/empathetic), signature phrases or words, topics of genuine expertise. Return ONLY valid JSON matching this schema: { vocabulary_complexity, sentence_length, formality_level, rhetorical_devices (array), opinion_strength, emotional_range, signature_phrases (array), expertise_topics (array), summary (string) }",
    messages: [
      {
        role: "user",
        content: `Industry: ${context.industry}\nAudience: ${context.target_audience}\nGoals: ${context.content_goals}\n\nAnswers:\n1. Belief: ${answers.belief}\n2. Failure: ${answers.failure}\n3. Advice: ${answers.advice}\n4. Annoyance: ${answers.annoyance}\n5. Success: ${answers.success}`,
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return getMockVoiceProfile(answers, context);
  return JSON.parse(jsonMatch[0]) as VoiceProfile;
}

export async function generateDrafts(
  voiceProfile: VoiceProfile,
  count: number = 5
): Promise<Array<{ title: string; content: string; platform: "linkedin" | "twitter"; topic: string }>> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return getMockDrafts(voiceProfile, count);
  }

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: `You are a ghostwriter. Write in this voice profile: ${JSON.stringify(voiceProfile)}. Generate ${count} social media posts. Mix LinkedIn and Twitter. Return ONLY a JSON array: [{ title, content, platform, topic }]`,
    messages: [
      {
        role: "user",
        content: `Generate ${count} posts based on trending topics in ${voiceProfile.expertise_topics.join(", ")}.`,
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) return getMockDrafts(voiceProfile, count);
  return JSON.parse(jsonMatch[0]);
}

export async function scoreVoiceMatch(
  draft: string,
  voiceProfile: VoiceProfile
): Promise<{ score: number; feedback: string }> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return { score: 78, feedback: "Strong voice alignment. Consider shorter sentences for punch." };
  }

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 512,
    system: "Score how well a draft matches a voice profile from 0-100. Return ONLY JSON: { score: number, feedback: string }",
    messages: [
      {
        role: "user",
        content: `Voice Profile: ${JSON.stringify(voiceProfile)}\n\nDraft:\n${draft}`,
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return { score: 70, feedback: "Unable to analyze." };
  return JSON.parse(jsonMatch[0]);
}

export async function regeneratePost(
  draft: string,
  voiceProfile: VoiceProfile,
  instructions: string,
  tone?: ToneAdjustment
): Promise<string> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return draft + "\n\n[Regenerated with adjusted tone]";
  }

  const toneMap = {
    authoritative: "more authoritative and commanding",
    conversational: "more conversational and approachable",
    emotional: "more emotional and passionate",
  };

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: `Rewrite this post in the user's voice. Voice profile: ${JSON.stringify(voiceProfile)}`,
    messages: [
      {
        role: "user",
        content: `Original:\n${draft}\n\nChanges requested: ${instructions}${tone ? `\nTone: Make it ${toneMap[tone]}` : ""}\n\nReturn only the rewritten post.`,
      },
    ],
  });

  return response.content[0].type === "text" ? response.content[0].text : draft;
}

export async function analyzeTopPosts(
  posts: Array<{ title: string; content: string; engagement_rate: number }>
): Promise<string> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return "Your top posts share a pattern: bold opening statements, personal anecdotes, and clear calls to action. Posts with contrarian takes drove 2.3x more engagement.";
  }

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: "Analyze top performing social posts and explain why they worked. Be specific and actionable.",
    messages: [
      {
        role: "user",
        content: JSON.stringify(posts),
      },
    ],
  });

  return response.content[0].type === "text" ? response.content[0].text : "";
}

export async function generateSamplePosts(
  voiceProfile: VoiceProfile,
  count: number = 3
): Promise<string[]> {
  const drafts = await generateDrafts(voiceProfile, count);
  return drafts.map((d) => d.content);
}

function getMockVoiceProfile(
  answers: VoiceInterviewAnswers,
  context: { industry: string }
): VoiceProfile {
  return {
    vocabulary_complexity: "moderate",
    sentence_length: "medium flowing",
    formality_level: "professional",
    rhetorical_devices: ["questions", "anecdotes"],
    opinion_strength: "bold",
    emotional_range: "passionate",
    signature_phrases: ["Here's the thing", "In my experience"],
    expertise_topics: [context.industry, "leadership", "innovation"],
    summary: `A ${context.industry} voice that blends professional insight with personal conviction. Based on interview: "${answers.belief.slice(0, 60)}..."`,
  };
}

function getMockDrafts(
  voiceProfile: VoiceProfile,
  count: number
): Array<{ title: string; content: string; platform: "linkedin" | "twitter"; topic: string }> {
  const topics = voiceProfile.expertise_topics;
  const platforms: Array<"linkedin" | "twitter"> = ["linkedin", "twitter"];

  return Array.from({ length: count }, (_, i) => ({
    title: `Draft ${i + 1}: ${topics[i % topics.length]}`,
    content: `Here's the thing about ${topics[i % topics.length]} — most people get it wrong.\n\nIn my experience, the difference between good and great isn't talent. It's consistency.\n\nWhat's your take?`,
    platform: platforms[i % 2],
    topic: topics[i % topics.length],
  }));
}
