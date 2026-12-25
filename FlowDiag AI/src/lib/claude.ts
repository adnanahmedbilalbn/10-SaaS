import type { ProjectSpec } from "@/types";
import { MOCK_PROJECTS } from "@/lib/mock-data";

const EXTRACTION_PROMPT = `You are a senior product manager and technical writer. Extract from this meeting transcript:
1. FUNCTIONAL REQUIREMENTS: Numbered list, each with priority (P0=must-have, P1=should-have, P2=nice-to-have), owner if mentioned, and description
2. USER STORIES: Format 'As a [persona], I want to [action] so that [outcome]' — one per distinct feature
3. ACCEPTANCE CRITERIA: For each user story, 3-5 testable criteria
4. USER FLOWS MENTIONED: Every flow described verbally — extract as Mermaid flowchart syntax
5. DATA ENTITIES: Any database tables, models, or data structures discussed
6. API ENDPOINTS: Any integrations or APIs mentioned
7. OPEN QUESTIONS: Unresolved items, things to follow up on
8. DECISIONS MADE: Explicit decisions made during the meeting
9. OUT OF SCOPE: Anything explicitly excluded
Return as structured JSON with keys: overview, functionalRequirements, userStories, dataEntities, apiEndpoints, openQuestions, decisions, outOfScope, diagrams (array of {id, title, mermaidCode}).`;

export function buildDemoSpec(transcript: string, projectName = "New Project"): ProjectSpec {
  const template = MOCK_PROJECTS[0].spec;
  const snippet = transcript.split("\n").find((l) => l.trim())?.slice(0, 120) || "Meeting discussion";
  return {
    ...template,
    overview: `Engineering spec generated from "${projectName}". Key topic: ${snippet}`,
    functionalRequirements: template.functionalRequirements.map((req, i) =>
      i === 0 ? { ...req, description: snippet } : req
    ),
    diagrams: template.diagrams.map((d, i) => ({
      ...d,
      id: `diag-${Date.now()}-${i}`,
    })),
  };
}

function normalizeSpec(raw: Record<string, unknown>, fallback: ProjectSpec): ProjectSpec {
  return {
    overview: String(raw.overview || fallback.overview),
    functionalRequirements: Array.isArray(raw.functionalRequirements)
      ? (raw.functionalRequirements as ProjectSpec["functionalRequirements"])
      : fallback.functionalRequirements,
    userStories: Array.isArray(raw.userStories)
      ? (raw.userStories as ProjectSpec["userStories"])
      : fallback.userStories,
    dataEntities: Array.isArray(raw.dataEntities)
      ? (raw.dataEntities as ProjectSpec["dataEntities"])
      : fallback.dataEntities,
    apiEndpoints: Array.isArray(raw.apiEndpoints)
      ? (raw.apiEndpoints as ProjectSpec["apiEndpoints"])
      : fallback.apiEndpoints,
    openQuestions: Array.isArray(raw.openQuestions)
      ? (raw.openQuestions as string[])
      : fallback.openQuestions,
    decisions: Array.isArray(raw.decisions) ? (raw.decisions as string[]) : fallback.decisions,
    outOfScope: Array.isArray(raw.outOfScope) ? (raw.outOfScope as string[]) : fallback.outOfScope,
    diagrams: Array.isArray(raw.diagrams)
      ? (raw.diagrams as ProjectSpec["diagrams"])
      : fallback.diagrams,
  };
}

export async function extractSpecFromTranscript(transcript: string, projectName?: string) {
  const fallback = buildDemoSpec(transcript, projectName);
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fallback;

  try {
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 8192,
      messages: [
        {
          role: "user",
          content: `${EXTRACTION_PROMPT}\n\n---\n\nTRANSCRIPT:\n${transcript}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") return fallback;

    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return fallback;

    const parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
    return normalizeSpec(parsed, fallback);
  } catch (error) {
    console.error("[FlowDiag] Spec extraction failed:", error);
    return fallback;
  }
}

export { EXTRACTION_PROMPT };
