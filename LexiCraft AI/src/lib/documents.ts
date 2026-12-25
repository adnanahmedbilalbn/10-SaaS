import type { DocumentTemplate, DocumentCategory, ClauseItem } from "@/types";

export const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
  "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio",
  "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota",
  "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia",
  "Wisconsin", "Wyoming", "District of Columbia",
];

const baseQuestions = {
  jurisdiction: {
    id: "jurisdiction",
    question: "What state or jurisdiction governs this agreement?",
    type: "state" as const,
  },
  effectiveDate: {
    id: "effective_date",
    question: "What is the effective date of this agreement?",
    type: "text" as const,
    placeholder: "e.g., June 21, 2026",
  },
};

export const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: "nda",
    name: "Non-Disclosure Agreement",
    category: "business",
    description: "Protect confidential information shared between parties",
    popular: true,
    questions: [
      { id: "disclosure_type", question: "Which party is disclosing confidential information?", type: "choice", options: ["Disclosing only", "Receiving only", "Mutual"] },
      baseQuestions.jurisdiction,
      { id: "info_type", question: "What type of information needs protection?", type: "choice", options: ["Technical", "Financial", "Business operations", "All of the above"] },
      { id: "duration", question: "How long should the confidentiality obligation last?", type: "choice", options: ["1 year", "2 years", "3 years", "5 years", "Indefinite"] },
      { id: "purpose", question: "What is the purpose of the disclosure?", type: "text", placeholder: "e.g., Evaluating a potential business partnership" },
      { id: "exceptions", question: "Any specific exceptions?", type: "checkbox", options: ["Publicly available information", "Prior knowledge", "Independent development", "Legal compulsion"] },
    ],
  },
  {
    id: "service-agreement",
    name: "Service Agreement",
    category: "business",
    description: "Define terms for professional services between parties",
    popular: true,
    questions: [
      { id: "provider", question: "Who is providing the services?", type: "text", placeholder: "Company or individual name" },
      { id: "client", question: "Who is receiving the services?", type: "text", placeholder: "Company or individual name" },
      baseQuestions.jurisdiction,
      { id: "services", question: "Describe the services to be provided", type: "text", placeholder: "Detailed description of scope" },
      { id: "payment", question: "What is the payment structure?", type: "choice", options: ["Fixed fee", "Hourly rate", "Milestone-based", "Retainer"] },
      { id: "term", question: "What is the contract term?", type: "choice", options: ["Month-to-month", "6 months", "1 year", "2 years", "Project-based"] },
      baseQuestions.effectiveDate,
    ],
  },
  {
    id: "consulting-agreement",
    name: "Consulting Agreement",
    category: "business",
    description: "Engage consultants for specialized advisory services",
    questions: [
      { id: "consultant", question: "Consultant name or company", type: "text", placeholder: "Consultant name" },
      { id: "client", question: "Client name or company", type: "text", placeholder: "Client name" },
      baseQuestions.jurisdiction,
      { id: "expertise", question: "Area of consulting expertise", type: "text", placeholder: "e.g., Marketing strategy, IT security" },
      { id: "rate", question: "Consulting rate", type: "text", placeholder: "e.g., $200/hour" },
      { id: "deliverables", question: "Expected deliverables", type: "text", placeholder: "List key deliverables" },
    ],
  },
  {
    id: "non-compete",
    name: "Non-Compete Agreement",
    category: "business",
    description: "Restrict competitive activities for a defined period",
    questions: [
      { id: "employee", question: "Employee or contractor name", type: "text", placeholder: "Full legal name" },
      { id: "employer", question: "Employer or company name", type: "text", placeholder: "Company name" },
      baseQuestions.jurisdiction,
      { id: "duration", question: "Non-compete duration", type: "choice", options: ["6 months", "1 year", "2 years", "3 years"] },
      { id: "geography", question: "Geographic scope", type: "choice", options: ["Local city", "State-wide", "Multi-state", "National"] },
      { id: "industry", question: "Restricted industry or activities", type: "text", placeholder: "Describe restricted activities" },
    ],
  },
  {
    id: "employment-contract",
    name: "Employment Contract",
    category: "employment",
    description: "Full employment terms for new hires",
    popular: true,
    questions: [
      { id: "employer", question: "Employer company name", type: "text", placeholder: "Company name" },
      { id: "employee", question: "Employee full name", type: "text", placeholder: "Employee name" },
      baseQuestions.jurisdiction,
      { id: "position", question: "Job title and department", type: "text", placeholder: "e.g., Senior Software Engineer" },
      { id: "salary", question: "Annual salary or hourly rate", type: "text", placeholder: "e.g., $120,000/year" },
      { id: "start_date", question: "Employment start date", type: "text", placeholder: "e.g., July 1, 2026" },
      { id: "benefits", question: "Benefits included", type: "checkbox", options: ["Health insurance", "401(k)", "Stock options", "PTO", "Remote work"] },
    ],
  },
  {
    id: "offer-letter",
    name: "Offer Letter",
    category: "employment",
    description: "Formal job offer with key terms",
    questions: [
      { id: "company", question: "Company name", type: "text", placeholder: "Company name" },
      { id: "candidate", question: "Candidate name", type: "text", placeholder: "Candidate name" },
      baseQuestions.jurisdiction,
      { id: "position", question: "Position title", type: "text", placeholder: "Job title" },
      { id: "salary", question: "Offered compensation", type: "text", placeholder: "e.g., $95,000/year" },
      { id: "start_date", question: "Proposed start date", type: "text", placeholder: "Start date" },
    ],
  },
  {
    id: "severance",
    name: "Severance Agreement",
    category: "employment",
    description: "Terms for employee separation and release",
    questions: [
      { id: "employer", question: "Employer name", type: "text", placeholder: "Company name" },
      { id: "employee", question: "Employee name", type: "text", placeholder: "Employee name" },
      baseQuestions.jurisdiction,
      { id: "severance_amount", question: "Severance payment amount", type: "text", placeholder: "e.g., 3 months salary" },
      { id: "last_day", question: "Last day of employment", type: "text", placeholder: "Last day" },
      { id: "release", question: "Include general release of claims?", type: "choice", options: ["Yes", "No"] },
    ],
  },
  {
    id: "independent-contractor",
    name: "Independent Contractor Agreement",
    category: "employment",
    description: "Engage contractors with proper classification",
    questions: [
      { id: "company", question: "Company name", type: "text", placeholder: "Hiring company" },
      { id: "contractor", question: "Contractor name", type: "text", placeholder: "Contractor name" },
      baseQuestions.jurisdiction,
      { id: "services", question: "Services to be performed", type: "text", placeholder: "Description of work" },
      { id: "rate", question: "Payment rate", type: "text", placeholder: "e.g., $75/hour" },
      { id: "term", question: "Contract duration", type: "choice", options: ["Project-based", "3 months", "6 months", "1 year"] },
    ],
  },
  {
    id: "operating-agreement",
    name: "Operating Agreement",
    category: "corporate",
    description: "LLC governance and member rights",
    questions: [
      { id: "llc_name", question: "LLC name", type: "text", placeholder: "Legal entity name" },
      baseQuestions.jurisdiction,
      { id: "members", question: "Number of members", type: "choice", options: ["Single member", "2 members", "3+ members"] },
      { id: "management", question: "Management structure", type: "choice", options: ["Member-managed", "Manager-managed"] },
      { id: "profit_split", question: "Profit/loss allocation", type: "text", placeholder: "e.g., Equal shares, or specify percentages" },
    ],
  },
  {
    id: "shareholder-agreement",
    name: "Shareholder Agreement",
    category: "corporate",
    description: "Rights and obligations of company shareholders",
    questions: [
      { id: "company", question: "Corporation name", type: "text", placeholder: "Company name" },
      baseQuestions.jurisdiction,
      { id: "shareholders", question: "Number of shareholders", type: "choice", options: ["2", "3", "4+", "Variable"] },
      { id: "voting", question: "Voting rights structure", type: "choice", options: ["One share one vote", "Weighted voting", "Super-voting shares"] },
      { id: "transfer", question: "Share transfer restrictions", type: "choice", options: ["Right of first refusal", "Board approval required", "No restrictions"] },
    ],
  },
  {
    id: "safe-note",
    name: "SAFE Note",
    category: "corporate",
    description: "Simple Agreement for Future Equity investment",
    questions: [
      { id: "company", question: "Company name", type: "text", placeholder: "Startup name" },
      { id: "investor", question: "Investor name", type: "text", placeholder: "Investor name" },
      baseQuestions.jurisdiction,
      { id: "amount", question: "Investment amount", type: "text", placeholder: "e.g., $250,000" },
      { id: "valuation_cap", question: "Valuation cap", type: "text", placeholder: "e.g., $5,000,000" },
      { id: "discount", question: "Discount rate", type: "choice", options: ["None", "10%", "15%", "20%"] },
    ],
  },
  {
    id: "ip-assignment",
    name: "IP Assignment Agreement",
    category: "corporate",
    description: "Transfer intellectual property rights",
    questions: [
      { id: "assignor", question: "Assignor (current owner)", type: "text", placeholder: "Person or entity transferring IP" },
      { id: "assignee", question: "Assignee (new owner)", type: "text", placeholder: "Person or entity receiving IP" },
      baseQuestions.jurisdiction,
      { id: "ip_type", question: "Type of IP being assigned", type: "checkbox", options: ["Patents", "Trademarks", "Copyrights", "Trade secrets", "Software code"] },
      { id: "consideration", question: "Consideration (payment)", type: "text", placeholder: "e.g., $10,000 or employment" },
    ],
  },
  {
    id: "residential-lease",
    name: "Residential Lease Agreement",
    category: "real-estate",
    description: "Standard residential rental agreement",
    questions: [
      { id: "landlord", question: "Landlord name", type: "text", placeholder: "Landlord or property manager" },
      { id: "tenant", question: "Tenant name", type: "text", placeholder: "Tenant name" },
      { id: "address", question: "Property address", type: "text", placeholder: "Full street address" },
      baseQuestions.jurisdiction,
      { id: "rent", question: "Monthly rent amount", type: "text", placeholder: "e.g., $2,400" },
      { id: "lease_term", question: "Lease term", type: "choice", options: ["Month-to-month", "6 months", "1 year", "2 years"] },
      { id: "deposit", question: "Security deposit amount", type: "text", placeholder: "e.g., $2,400" },
    ],
  },
  {
    id: "commercial-lease",
    name: "Commercial Lease Agreement",
    category: "real-estate",
    description: "Business property rental terms",
    questions: [
      { id: "landlord", question: "Landlord/lessor name", type: "text", placeholder: "Property owner" },
      { id: "tenant", question: "Tenant/lessee name", type: "text", placeholder: "Business name" },
      { id: "premises", question: "Premises description", type: "text", placeholder: "Address and square footage" },
      baseQuestions.jurisdiction,
      { id: "rent", question: "Monthly base rent", type: "text", placeholder: "e.g., $8,500/month" },
      { id: "term", question: "Lease term", type: "choice", options: ["1 year", "3 years", "5 years", "10 years"] },
      { id: "use", question: "Permitted use", type: "text", placeholder: "e.g., General office, retail" },
    ],
  },
  {
    id: "sublease",
    name: "Sublease Agreement",
    category: "real-estate",
    description: "Sublet rental property to a third party",
    questions: [
      { id: "sublessor", question: "Original tenant (sublessor)", type: "text", placeholder: "Current tenant name" },
      { id: "sublessee", question: "New tenant (sublessee)", type: "text", placeholder: "Subtenant name" },
      baseQuestions.jurisdiction,
      { id: "address", question: "Property address", type: "text", placeholder: "Full address" },
      { id: "rent", question: "Sublease rent", type: "text", placeholder: "Monthly rent" },
      { id: "term", question: "Sublease term", type: "text", placeholder: "Start and end dates" },
    ],
  },
  {
    id: "buyers-agreement",
    name: "Buyer's Agreement",
    category: "real-estate",
    description: "Real estate buyer representation agreement",
    questions: [
      { id: "buyer", question: "Buyer name", type: "text", placeholder: "Buyer name" },
      { id: "agent", question: "Agent/broker name", type: "text", placeholder: "Real estate agent" },
      baseQuestions.jurisdiction,
      { id: "property_type", question: "Property type sought", type: "choice", options: ["Single family", "Condo", "Multi-family", "Commercial", "Land"] },
      { id: "price_range", question: "Price range", type: "text", placeholder: "e.g., $400,000 - $600,000" },
      { id: "commission", question: "Commission structure", type: "text", placeholder: "e.g., 3% of purchase price" },
    ],
  },
  {
    id: "privacy-policy",
    name: "Privacy Policy",
    category: "ip-digital",
    description: "Website and app privacy compliance document",
    questions: [
      { id: "company", question: "Company/website name", type: "text", placeholder: "Your company name" },
      { id: "website", question: "Website URL", type: "text", placeholder: "https://example.com" },
      baseQuestions.jurisdiction,
      { id: "data_collected", question: "Types of data collected", type: "checkbox", options: ["Personal info", "Payment data", "Usage analytics", "Cookies", "Location data"] },
      { id: "third_party", question: "Third-party services used", type: "checkbox", options: ["Google Analytics", "Stripe", "Mailchimp", "Facebook Pixel", "None"] },
      { id: "ccpa", question: "Need CCPA compliance?", type: "choice", options: ["Yes", "No", "Not sure"] },
    ],
  },
  {
    id: "terms-of-service",
    name: "Terms of Service",
    category: "ip-digital",
    description: "Legal terms governing use of your platform",
    questions: [
      { id: "company", question: "Company name", type: "text", placeholder: "Your company" },
      { id: "service", question: "Service description", type: "text", placeholder: "Brief description of your service" },
      baseQuestions.jurisdiction,
      { id: "user_type", question: "User type", type: "choice", options: ["B2B (business users)", "B2C (consumers)", "Both"] },
      { id: "payment", question: "Is this a paid service?", type: "choice", options: ["Free", "Freemium", "Paid subscription", "One-time purchase"] },
    ],
  },
  {
    id: "software-license",
    name: "Software License Agreement",
    category: "ip-digital",
    description: "License terms for software products",
    questions: [
      { id: "licensor", question: "Licensor (software owner)", type: "text", placeholder: "Company name" },
      { id: "licensee", question: "Licensee (user)", type: "text", placeholder: "Customer name" },
      baseQuestions.jurisdiction,
      { id: "license_type", question: "License type", type: "choice", options: ["Perpetual", "Subscription", "Enterprise", "Open source derivative"] },
      { id: "restrictions", question: "Usage restrictions", type: "checkbox", options: ["No reverse engineering", "No redistribution", "Seat-limited", "Geographic restrictions"] },
    ],
  },
  {
    id: "website-agreement",
    name: "Website Agreement",
    category: "ip-digital",
    description: "Terms for website development and hosting",
    questions: [
      { id: "developer", question: "Developer/agency name", type: "text", placeholder: "Web developer" },
      { id: "client", question: "Client name", type: "text", placeholder: "Client company" },
      baseQuestions.jurisdiction,
      { id: "scope", question: "Project scope", type: "text", placeholder: "Website features and pages" },
      { id: "price", question: "Project price", type: "text", placeholder: "e.g., $15,000" },
      { id: "maintenance", question: "Include maintenance?", type: "choice", options: ["Yes — monthly retainer", "Yes — hourly", "No"] },
    ],
  },
];

export const CATEGORY_META: Record<DocumentCategory, { label: string; icon: string }> = {
  business: { label: "Business Agreements", icon: "Briefcase" },
  employment: { label: "Employment", icon: "Users" },
  corporate: { label: "Corporate", icon: "Building2" },
  "real-estate": { label: "Real Estate", icon: "Home" },
  "ip-digital": { label: "IP & Digital", icon: "Globe" },
};

export function getTemplateById(id: string): DocumentTemplate | undefined {
  return DOCUMENT_TEMPLATES.find((t) => t.id === id);
}

export function getPopularTemplates(): DocumentTemplate[] {
  return DOCUMENT_TEMPLATES.filter((t) => t.popular);
}

export const CLAUSE_LIBRARY: ClauseItem[] = [
  { id: "c1", title: "Force Majeure", category: "General", content: "Neither party shall be liable for any failure or delay in performing its obligations under this Agreement where such failure or delay results from any cause beyond the reasonable control of that party, including but not limited to acts of God, natural disasters, war, terrorism, riots, embargoes, acts of civil or military authorities, fire, floods, accidents, strikes, or shortages of transportation, facilities, fuel, energy, labor, or materials.", explanation: "Protects both parties if unforeseen events prevent them from fulfilling the contract.", tags: ["general", "risk", "protection"] },
  { id: "c2", title: "Indemnification", category: "Liability", content: "Each party agrees to indemnify, defend, and hold harmless the other party and its officers, directors, employees, and agents from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorneys' fees) arising out of or relating to any breach of this Agreement or any negligent or wrongful act or omission of the indemnifying party.", explanation: "Requires one party to cover legal costs if their actions cause harm to the other party.", tags: ["liability", "protection"] },
  { id: "c3", title: "Limitation of Liability", category: "Liability", content: "IN NO EVENT SHALL EITHER PARTY BE LIABLE TO THE OTHER FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUES, WHETHER INCURRED DIRECTLY OR INDIRECTLY. THE TOTAL LIABILITY OF EITHER PARTY UNDER THIS AGREEMENT SHALL NOT EXCEED THE TOTAL AMOUNTS PAID OR PAYABLE BY CLIENT HEREUNDER IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM.", explanation: "Caps financial exposure and excludes certain types of damages.", tags: ["liability", "risk"] },
  { id: "c4", title: "Governing Law", category: "General", content: "This Agreement shall be governed by and construed in accordance with the laws of the State of [JURISDICTION], without regard to its conflict of laws principles. Any legal action or proceeding arising under this Agreement shall be brought exclusively in the courts located in [JURISDICTION].", explanation: "Specifies which state's laws apply and where disputes will be resolved.", tags: ["general", "jurisdiction"] },
  { id: "c5", title: "Arbitration", category: "Dispute Resolution", content: "Any dispute arising out of or relating to this Agreement shall be resolved through binding arbitration administered by the American Arbitration Association in accordance with its Commercial Arbitration Rules. The arbitration shall take place in [CITY, STATE]. The arbitrator's decision shall be final and binding, and judgment on the award may be entered in any court of competent jurisdiction.", explanation: "Requires disputes to be resolved through private arbitration instead of court.", tags: ["dispute", "arbitration"] },
  { id: "c6", title: "Confidentiality", category: "NDA", content: "The Receiving Party agrees to hold all Confidential Information in strict confidence and not to disclose such information to any third party without the prior written consent of the Disclosing Party. The Receiving Party shall use the same degree of care to protect Confidential Information as it uses to protect its own confidential information, but in no event less than reasonable care.", explanation: "Standard clause protecting shared business secrets and sensitive information.", tags: ["nda", "confidentiality"] },
  { id: "c7", title: "Non-Solicitation", category: "Employment", content: "During the term of this Agreement and for a period of twelve (12) months thereafter, neither party shall directly or indirectly solicit, recruit, or hire any employee or contractor of the other party who was involved in the performance of this Agreement, without the prior written consent of the other party.", explanation: "Prevents poaching employees or contractors from the other party.", tags: ["employment", "non-solicit"] },
  { id: "c8", title: "Intellectual Property Ownership", category: "IP", content: "All work product, inventions, discoveries, improvements, and intellectual property created by Contractor in the course of performing services under this Agreement shall be the sole and exclusive property of Client. Contractor hereby assigns to Client all right, title, and interest in and to such work product, including all copyrights, patents, and other intellectual property rights.", explanation: "Ensures the client owns all work created by a contractor or employee.", tags: ["ip", "ownership"] },
  { id: "c9", title: "Termination for Convenience", category: "General", content: "Either party may terminate this Agreement for any reason or no reason upon thirty (30) days' prior written notice to the other party. Upon termination, Client shall pay Contractor for all services performed and expenses incurred prior to the effective date of termination.", explanation: "Allows either party to end the contract with notice, without needing a specific reason.", tags: ["termination", "general"] },
  { id: "c10", title: "Assignment", category: "General", content: "Neither party may assign or transfer this Agreement or any of its rights or obligations hereunder without the prior written consent of the other party, except that either party may assign this Agreement to an affiliate or in connection with a merger, acquisition, or sale of all or substantially all of its assets, provided the assignee agrees in writing to be bound by the terms of this Agreement.", explanation: "Controls whether the contract can be transferred to another party.", tags: ["general", "transfer"] },
  { id: "c11", title: "Entire Agreement", category: "General", content: "This Agreement constitutes the entire agreement between the parties with respect to the subject matter hereof and supersedes all prior and contemporaneous agreements, representations, and understandings, whether written or oral. This Agreement may only be modified by a written instrument signed by both parties.", explanation: "States this document is the complete agreement and overrides prior discussions.", tags: ["general", "integration"] },
  { id: "c12", title: "Severability", category: "General", content: "If any provision of this Agreement is held to be invalid, illegal, or unenforceable, the validity, legality, and enforceability of the remaining provisions shall not in any way be affected or impaired thereby. The parties shall negotiate in good faith to replace any invalid provision with a valid provision that most closely approximates the intent of the invalid provision.", explanation: "Keeps the rest of the contract valid even if one clause is struck down.", tags: ["general", "enforceability"] },
];

export function parseDocumentSections(content: string): { title: string; content: string }[] {
  const sections: { title: string; content: string }[] = [];
  const parts = content.split(/(?=^#{1,3}\s|\n\d+\.\s+[A-Z])/m);

  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const lines = trimmed.split("\n");
    const firstLine = lines[0]?.replace(/^#+\s*/, "").replace(/^\d+\.\s*/, "") || "Section";
    const body = lines.slice(1).join("\n").trim() || trimmed;
    sections.push({ title: firstLine, content: body });
  }

  if (sections.length === 0) {
    sections.push({ title: "Document", content });
  }

  return sections;
}
