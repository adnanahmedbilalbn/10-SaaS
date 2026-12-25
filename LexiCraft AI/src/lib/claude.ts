import Anthropic from "@anthropic-ai/sdk";
import { getEffectiveApiKey } from "@/lib/db";
import { parseDocumentSections } from "@/lib/documents";
import type { DocumentSection } from "@/types";

function getClient(apiKey?: string): Anthropic | null {
  const key = apiKey || process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  return new Anthropic({ apiKey: key });
}

function generateMockDocument(
  documentType: string,
  jurisdiction: string,
  answers: Record<string, string | string[]>
): { sections: DocumentSection[]; risk_flags: string[] } {
  const partyA = (answers.provider as string) || (answers.employer as string) || (answers.company as string) || "Party A";
  const partyB = (answers.client as string) || (answers.employee as string) || (answers.investor as string) || "Party B";

  const sections: DocumentSection[] = [
    {
      id: "s1",
      title: "Preamble",
      content: `This ${documentType} ("Agreement") is entered into as of the Effective Date by and between ${partyA} ("First Party") and ${partyB} ("Second Party"), collectively referred to as the "Parties." This Agreement shall be governed by the laws of the State of ${jurisdiction}.`,
      confidence: "high",
    },
    {
      id: "s2",
      title: "Definitions",
      content: `"Confidential Information" means any non-public information disclosed by either Party. "Effective Date" means the date first written above. "Term" means the duration specified in Section 4 of this Agreement.`,
      confidence: "high",
    },
    {
      id: "s3",
      title: "Obligations",
      content: `Each Party agrees to perform its obligations under this Agreement in a professional and workmanlike manner, in accordance with applicable laws and regulations of ${jurisdiction}. Neither Party shall assign its rights without prior written consent.`,
      confidence: "high",
    },
    {
      id: "s4",
      title: "Term and Termination",
      content: `This Agreement shall commence on the Effective Date and continue for the term specified by the Parties, unless earlier terminated in accordance with this Section. Either Party may terminate upon thirty (30) days' written notice.`,
      confidence: "medium",
    },
    {
      id: "s5",
      title: "Governing Law",
      content: `This Agreement shall be governed by and construed in accordance with the laws of the State of ${jurisdiction}, without regard to conflict of laws principles. Any disputes shall be resolved in the courts of ${jurisdiction}.`,
      confidence: "high",
    },
    {
      id: "s6",
      title: "Miscellaneous",
      content: `This Agreement constitutes the entire agreement between the Parties. If any provision is held invalid, the remaining provisions shall continue in full force. This Agreement may only be amended in writing signed by both Parties.`,
      confidence: "high",
    },
  ];

  const risk_flags: string[] = [];
  if (documentType.toLowerCase().includes("non-compete") && jurisdiction === "California") {
    risk_flags.push("Non-compete clauses are generally unenforceable in California (Bus. & Prof. Code § 16600)");
  }
  if (answers.duration === "Indefinite") {
    risk_flags.push("Indefinite confidentiality terms may be challenged as unreasonable in some jurisdictions");
  }

  return { sections, risk_flags };
}

export async function generateDocument(
  userId: string,
  documentType: string,
  jurisdiction: string,
  answers: Record<string, string | string[]>
): Promise<{ sections: DocumentSection[]; risk_flags: string[] }> {
  const apiKey = await getEffectiveApiKey(userId, "anthropic_key");
  const client = getClient(apiKey ?? undefined);

  if (!client) {
    return generateMockDocument(documentType, jurisdiction, answers);
  }

  const answersText = Object.entries(answers)
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
    .join("\n");

  const systemPrompt = `You are a licensed attorney drafting legal documents. Generate a complete, enforceable ${documentType} governed by ${jurisdiction} law. Use proper legal language. Include all standard clauses for this document type plus any clauses warranted by the specific facts provided. Format with clear section headings (use ## for headings) and numbered clauses.`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: systemPrompt,
    messages: [
      {
        role: "user",
        content: `Generate a ${documentType} with the following details:\n\nJurisdiction: ${jurisdiction}\n\nInterview Answers:\n${answersText}`,
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  const parsed = parseDocumentSections(text);

  const sections: DocumentSection[] = parsed.map((s, i) => ({
    id: `s${i + 1}`,
    title: s.title,
    content: s.content,
    confidence: "high" as const,
  }));

  const risk_flags: string[] = [];
  if (text.toLowerCase().includes("non-compete") && jurisdiction === "California") {
    risk_flags.push("Document contains non-compete language — generally unenforceable in California");
  }

  return { sections, risk_flags };
}

export async function explainClause(
  userId: string,
  clauseText: string,
  documentType: string
): Promise<string> {
  const apiKey = await getEffectiveApiKey(userId, "anthropic_key");
  const client = getClient(apiKey ?? undefined);

  if (!client) {
    return `This clause is a standard provision in ${documentType} documents. It establishes the legal obligations and rights of the parties involved. In plain English: it defines what each party must do, what happens if they don't, and how disputes will be handled under applicable law.`;
  }

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: `Explain this legal clause from a ${documentType} in plain English that a non-lawyer can understand. Be concise (2-3 sentences):\n\n"${clauseText}"`,
      },
    ],
  });

  return response.content[0].type === "text" ? response.content[0].text : "Unable to generate explanation.";
}

export async function improveClause(
  userId: string,
  clauseText: string,
  improvement: "stronger" | "friendlier" | "custom",
  documentType: string,
  customInstruction?: string
): Promise<string> {
  const apiKey = await getEffectiveApiKey(userId, "anthropic_key");
  const client = getClient(apiKey ?? undefined);

  const instructions = {
    stronger: "Rewrite this clause with more specific protections and stronger enforcement language while remaining legally enforceable.",
    friendlier: "Rewrite this clause in softer, more collaborative language while maintaining legal protection.",
    custom: customInstruction || "Improve this clause.",
  };

  if (!client) {
    if (improvement === "friendlier") {
      return clauseText.replace(/shall/gi, "will").replace(/must/gi, "agrees to");
    }
    return `${clauseText}\n\nAdditionally, any breach of this provision shall entitle the non-breaching party to seek injunctive relief and recover reasonable attorneys' fees.`;
  }

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `${instructions[improvement]} Context: ${documentType}.\n\nOriginal clause:\n"${clauseText}"\n\nReturn only the rewritten clause text.`,
      },
    ],
  });

  return response.content[0].type === "text" ? response.content[0].text : clauseText;
}

export async function draftNewClause(
  userId: string,
  description: string,
  documentType: string,
  jurisdiction: string
): Promise<string> {
  const apiKey = await getEffectiveApiKey(userId, "anthropic_key");
  const client = getClient(apiKey ?? undefined);

  if (!client) {
    return `[${description}] — The parties agree that ${description.toLowerCase()}. This provision shall be governed by the laws of ${jurisdiction} and shall survive termination of this Agreement.`;
  }

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Draft a legal clause for a ${documentType} governed by ${jurisdiction} law based on this description: "${description}". Use proper legal language. Return only the clause text with a section heading.`,
      },
    ],
  });

  return response.content[0].type === "text" ? response.content[0].text : "";
}
