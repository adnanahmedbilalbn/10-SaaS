import type {
  SessionUser,
  IntakeAnswers,
  NarrativeSection,
  InvestorMatch,
  DeckSlide,
  QAItem,
} from "@/types";

export const MOCK_USER: SessionUser = {
  id: "demo-user-pitchos",
  email: "demo@pitchos.ai",
  full_name: "Alex Chen",
  company: "NeuralFlow AI",
  email_verified: true,
  subscription_tier: "founder",
  subscription_status: "active",
  subscription_expires_at: null,
  trial_ends_at: null,
  stripe_customer_id: null,
  is_demo: true,
  created_at: "2026-01-15T00:00:00Z",
  intake_complete: true,
};

export const MOCK_INTAKE: IntakeAnswers = {
  company_name: "NeuralFlow AI",
  one_liner: "AI-powered workflow automation for enterprise teams",
  problem:
    "Enterprise teams waste 40% of their time on repetitive manual workflows. Mid-market companies ($10M-$500M revenue) lack the engineering resources to build custom automation.",
  solution:
    "NeuralFlow uses fine-tuned LLMs to learn team workflows from observation, then automates them with human-in-the-loop approval. No-code setup in under 30 minutes.",
  market_size:
    "TAM: $47B (global workflow automation). SAM: $8.2B (mid-market enterprise). SOM: $420M (US mid-market, year 3 target).",
  business_model:
    "SaaS subscription: $15/seat/month (Starter), $45/seat/month (Pro), $120/seat/month (Enterprise). Average contract value: $36K/year.",
  traction:
    "$840K ARR, 47 enterprise customers, 15% MoM growth for 8 months. Key partnerships: Salesforce AppExchange, Microsoft Teams integration.",
  funding_round:
    "Raising $3M seed round. Use of funds: 50% engineering, 30% sales, 20% operations. Target close: Q3 2026.",
  team:
    "Alex Chen (CEO) — ex-Stripe PM, 2nd time founder. Sarah Kim (CTO) — ex-Google Brain, PhD Stanford. James Park (VP Sales) — built $12M ARR sales team at Datadog.",
  competitive_landscape:
    "Zapier (no AI learning), UiPath (too complex for mid-market), Microsoft Power Automate (locked to Microsoft ecosystem).",
  unfair_advantage:
    "Proprietary workflow learning algorithm with 94% accuracy after 2 weeks of observation. Only solution that learns without explicit configuration.",
  previous_funding: "$500K pre-seed from Y Combinator W25 batch",
  target_investor_type: "vc",
  geography: "us",
  stage: "seed",
  existing_conversations: "Initial call with Sequoia scout program. Intro pending from YC partner.",
};

export const MOCK_NARRATIVE: NarrativeSection[] = [
  {
    id: "problem",
    title: "Problem Statement",
    content:
      "Mid-market enterprises ($10M–$500M revenue) lose 40% of employee time to repetitive manual workflows — data entry, approval chains, cross-system sync. Unlike Fortune 500s with dedicated automation teams, these companies lack the engineering resources to build custom solutions. The result: $2.3M average annual productivity loss per company, with workflow bottlenecks directly impacting revenue growth.",
  },
  {
    id: "solution",
    title: "Solution Narrative",
    content:
      "NeuralFlow observes how teams work, learns their workflows through fine-tuned LLMs, and automates them with human-in-the-loop approval. Why now: LLMs finally make passive workflow learning possible. Why us: our proprietary algorithm achieves 94% accuracy after 2 weeks — 3x better than rule-based alternatives. Why this approach: no-code setup means mid-market teams deploy in 30 minutes, not 6 months.",
  },
  {
    id: "market",
    title: "Market Size Story",
    content:
      "The global workflow automation market is $47B (Gartner 2025), growing 23% annually. Our serviceable market: $8.2B in mid-market enterprise automation. Beachhead: US companies with 100–2,000 employees using 5+ SaaS tools — 42,000 companies, $420M addressable in year 3 at 2% penetration.",
  },
  {
    id: "business_model",
    title: "Business Model",
    content:
      "Three-tier SaaS: Starter ($15/seat/mo), Pro ($45/seat/mo), Enterprise ($120/seat/mo). Average contract value: $36K/year with 18-month payback. Gross margin: 82%. Net revenue retention: 134% (expansion from seat growth + tier upgrades). Land-and-expand motion: start with one team, expand to full org within 6 months.",
  },
  {
    id: "traction",
    title: "Traction Highlights",
    content:
      "$840K ARR with 47 enterprise customers and 15% MoM growth for 8 consecutive months. Salesforce AppExchange launch drove 23 new customers in Q1. Microsoft Teams integration completed — pipeline of 180 qualified leads. Logo customers include 3 Fortune 500 subsidiaries and 12 YC companies.",
  },
  {
    id: "team",
    title: "Team Story",
    content:
      "Alex Chen (CEO): Ex-Stripe PM who built payment automation for 50K merchants. Second-time founder — sold first company to Twilio. Sarah Kim (CTO): Ex-Google Brain, Stanford PhD in ML. Published 12 papers on sequence learning. James Park (VP Sales): Built $12M ARR sales team at Datadog from 0. This team has shipped automation products used by 100M+ users.",
  },
  {
    id: "ask",
    title: "Ask & Use of Funds",
    content:
      "Raising $3M seed to reach $3M ARR in 18 months. Use of funds: 50% engineering (ML team expansion + enterprise features), 30% sales (2 AEs + SDR team), 20% operations. Milestones: $2M ARR by month 12, 150 customers, launch European market. Target close: Q3 2026.",
  },
];

export const MOCK_INVESTORS: InvestorMatch[] = [
  {
    id: "inv-1",
    name: "Sarah Mitchell",
    fund: "Benchmark Capital",
    stage_focus: "Seed, Series A",
    match_score: 94,
    match_reasons: [
      "Led 4 enterprise SaaS seed rounds in last 18 months",
      "Public thesis on AI-native workflow tools",
      "Portfolio includes 2 companies in adjacent space (Notion, Linear)",
    ],
    recent_investments: ["Linear ($35M Series B)", "Retool ($45M Series C)", "Airplane ($20M Series A)"],
    public_statements: [
      "Looking for founders who've lived the problem they're solving",
      "We invest in category-defining SaaS at seed with $500K+ ARR",
    ],
    sector: "Enterprise SaaS",
    geography: "US",
    check_size: "$3M–$8M",
    fund_size: "$425M",
    outreach_status: "not_contacted",
  },
  {
    id: "inv-2",
    name: "Marcus Webb",
    fund: "First Round Capital",
    stage_focus: "Pre-seed, Seed",
    match_score: 91,
    match_reasons: [
      "First Round's 'Seed Stage' fund focuses on technical founders",
      "Invested in 3 YC companies in workflow/automation",
      "Check size aligns with $3M raise target",
    ],
    recent_investments: ["Clay ($40M Series B)", "Pylon ($17M Series A)", "Vanta ($50M Series B)"],
    public_statements: [
      "We back technical founders building for the mid-market",
      "The best seed investments come from founders with distribution insight",
    ],
    sector: "B2B SaaS",
    geography: "US",
    check_size: "$1M–$5M",
    fund_size: "$175M",
    outreach_status: "not_contacted",
  },
  {
    id: "inv-3",
    name: "Priya Sharma",
    fund: "Bessemer Venture Partners",
    stage_focus: "Seed, Series A",
    match_score: 88,
    match_reasons: [
      "Bessemer's Cloud Index includes workflow automation leaders",
      "Published 'State of the Cloud' report highlights AI automation",
      "Active in Salesforce ecosystem investments",
    ],
    recent_investments: ["Canva ($200M Series A)", "Twilio ($12M Series B)", "Shopify ($7M Series A)"],
    public_statements: [
      "We look for 10x better, not 10% better",
      "NRR above 120% is our minimum bar for seed SaaS",
    ],
    sector: "Cloud SaaS",
    geography: "US",
    check_size: "$2M–$10M",
    fund_size: "$3.5B",
    outreach_status: "emailed",
    generated_email:
      "Priya — Your thesis on AI-native workflow tools resonated with what we're building at NeuralFlow. After seeing Bessemer's investment in the Salesforce ecosystem, I noticed our AppExchange launch drove 23 customers in Q1. We're at $840K ARR with 134% NRR — would love 15 minutes to share how our workflow learning algorithm achieves 94% accuracy.",
  },
  {
    id: "inv-4",
    name: "David Park",
    fund: "Index Ventures",
    stage_focus: "Seed, Series A",
    match_score: 86,
    match_reasons: [
      "Index has strong European + US presence for global expansion",
      "Portfolio overlap with automation: Figma, Notion, Discord",
      "Partner focus on product-led growth SaaS",
    ],
    recent_investments: ["Figma ($50M Series B)", "Discord ($100M Series C)", "Revolut ($66M Series B)"],
    public_statements: [
      "Product-led growth is the most capital-efficient go-to-market",
      "We invest globally but prefer US-incorporated companies",
    ],
    sector: "Productivity",
    geography: "Global",
    check_size: "$2M–$8M",
    fund_size: "$2.1B",
    outreach_status: "responded",
  },
  {
    id: "inv-5",
    name: "Jennifer Liu",
    fund: "a16z",
    stage_focus: "Seed",
    match_score: 84,
    match_reasons: [
      "a16z seed fund actively investing in AI infrastructure",
      "Published 'AI Application Layer' thesis matches NeuralFlow",
      "Network effects for platform distribution",
    ],
    recent_investments: ["Character.AI ($150M Series A)", "Harvey ($21M Series A)", "Mistral ($113M Series A)"],
    public_statements: [
      "The application layer of AI is where the next $100B companies will be built",
      "We want founders who can articulate why now, not just what",
    ],
    sector: "AI Applications",
    geography: "US",
    check_size: "$1M–$5M",
    fund_size: "$4.5B",
    outreach_status: "meeting",
  },
  {
    id: "inv-6",
    name: "Robert Chen",
    fund: "Greylock Partners",
    stage_focus: "Seed, Series A",
    match_score: 82,
    match_reasons: [
      "Greylock's enterprise practice led 6 SaaS seed rounds in 2025",
      "Partner wrote about 'invisible automation' trend",
      "Strong founder network for enterprise sales intros",
    ],
    recent_investments: ["Workday ($10M Series A)", "Palo Alto Networks ($8M Series A)", "Cloudera ($5M Series A)"],
    public_statements: [
      "The best enterprise software disappears into existing workflows",
      "We invest in founders with deep domain expertise",
    ],
    sector: "Enterprise",
    geography: "US",
    check_size: "$3M–$10M",
    fund_size: "$1B",
    outreach_status: "not_contacted",
  },
];

export const MOCK_DECK: DeckSlide[] = [
  { id: "s1", number: 1, title: "Title Slide", key_message: "NeuralFlow AI — Workflow automation that learns", bullets: ["NeuralFlow AI", "The workflow OS for mid-market teams", "Seed Round — $3M"], data_points: ["Company logo", "Founder names", "Contact email"] },
  { id: "s2", number: 2, title: "Problem", key_message: "40% of enterprise time wasted on manual workflows", bullets: ["Mid-market lacks automation engineering", "$2.3M annual productivity loss per company", "Existing tools require 6-month implementation"], data_points: ["40% stat", "Market size of affected companies", "Customer interview quotes"] },
  { id: "s3", number: 3, title: "Solution", key_message: "AI that learns workflows by observation", bullets: ["Passive workflow learning via fine-tuned LLMs", "94% accuracy after 2 weeks", "30-minute no-code setup"], data_points: ["Product screenshot", "Accuracy benchmark chart", "Setup time comparison"] },
  { id: "s4", number: 4, title: "Why Now", key_message: "LLMs make passive learning possible for the first time", bullets: ["GPT-4+ enables workflow understanding", "Remote work increased SaaS tool sprawl", "Mid-market digitization accelerated post-COVID"], data_points: ["LLM capability timeline", "SaaS tools per company trend"] },
  { id: "s5", number: 5, title: "Market Size", key_message: "$47B market, $8.2B serviceable", bullets: ["TAM: $47B global workflow automation", "SAM: $8.2B mid-market enterprise", "SOM: $420M US mid-market year 3"], data_points: ["TAM/SAM/SOM diagram", "Gartner citation", "Growth rate"] },
  { id: "s6", number: 6, title: "Product Demo", key_message: "From observation to automation in 30 minutes", bullets: ["Install browser extension", "AI observes workflows for 2 weeks", "One-click automation deployment"], data_points: ["Product demo GIF", "Before/after workflow diagram"] },
  { id: "s7", number: 7, title: "Business Model", key_message: "SaaS with 82% gross margin and 134% NRR", bullets: ["$15–$120/seat/month tiered pricing", "$36K average contract value", "Land-and-expand motion"], data_points: ["Pricing table", "Unit economics", "NRR chart"] },
  { id: "s8", number: 8, title: "Traction", key_message: "$840K ARR, 15% MoM growth", bullets: ["47 enterprise customers", "Salesforce AppExchange launch", "Microsoft Teams integration live"], data_points: ["ARR growth chart", "Customer logos", "Pipeline metrics"] },
  { id: "s9", number: 9, title: "Competition", key_message: "Only solution with passive workflow learning", bullets: ["Zapier: manual configuration required", "UiPath: too complex for mid-market", "NeuralFlow: learns automatically"], data_points: ["Competitive matrix", "Feature comparison"] },
  { id: "s10", number: 10, title: "Team", key_message: "Shipped automation for 100M+ users", bullets: ["Alex Chen — ex-Stripe PM, 2nd time founder", "Sarah Kim — ex-Google Brain, Stanford PhD", "James Park — built $12M ARR at Datadog"], data_points: ["Founder photos", "Previous company logos", "Relevant achievements"] },
  { id: "s11", number: 11, title: "Financials", key_message: "Path to $3M ARR in 18 months", bullets: ["Current: $840K ARR", "Target: $3M ARR month 18", "Break-even at $2.1M ARR"], data_points: ["Revenue projection chart", "Burn rate", "Hiring plan"] },
  { id: "s12", number: 12, title: "The Ask", key_message: "Raising $3M seed — Q3 2026 close", bullets: ["50% engineering", "30% sales", "20% operations"], data_points: ["Use of funds pie chart", "18-month milestones", "Contact info"] },
];

export const MOCK_QA: QAItem[] = [
  { id: "qa-1", question: "What's your moat? Why can't Zapier add this feature?", answer: "Our proprietary workflow learning algorithm requires 18 months of labeled training data from enterprise deployments. Zapier's architecture is built for explicit rule configuration — retrofitting passive learning would require rebuilding their core engine. We have 3 patents pending on our observation-to-automation pipeline.", category: "Competition" },
  { id: "qa-2", question: "How do you acquire customers?", answer: "Three channels: (1) Salesforce AppExchange — 23 customers in Q1, (2) Product-led growth via free tier — 15% convert to paid within 60 days, (3) Outbound to mid-market ops teams — $4,200 CAC with 8-month payback.", category: "Go-to-Market" },
  { id: "qa-3", question: "What's your churn rate?", answer: "Net revenue retention is 134% — we don't have net churn. Gross logo churn is 4% annually, concentrated in companies under 50 employees who outgrow our Starter tier rather than upgrading.", category: "Metrics" },
  { id: "qa-4", question: "Why will mid-market adopt AI workflow tools now?", answer: "Three catalysts: remote work created 3x more SaaS tools per team, LLM costs dropped 90% in 18 months making passive learning economical, and the talent shortage means companies can't hire automation engineers.", category: "Market" },
  { id: "qa-5", question: "What happens if OpenAI/Microsoft builds this?", answer: "Microsoft Power Automate serves the Fortune 500 with 6-month implementations. We're optimized for mid-market speed (30 min setup). Our moat is proprietary training data — 47 deployments generating workflow patterns that improve our model daily.", category: "Competition" },
];

export const INTAKE_QUESTIONS = [
  { id: "q1", field: "company_name", label: "Company name and one-line description", placeholder: "NeuralFlow AI — AI workflow automation for enterprise teams", type: "combined" as const },
  { id: "q2", field: "problem", label: "What problem are you solving?", sublabel: "For whom, and how painful is it?", placeholder: "Describe the pain point, target customer, and severity...", type: "textarea" as const },
  { id: "q3", field: "solution", label: "Your solution — how does it work?", placeholder: "Explain your product and approach...", type: "textarea" as const },
  { id: "q4", field: "market_size", label: "Market size — TAM/SAM/SOM", sublabel: "AI helps calculate if you don't know", placeholder: "TAM: $X, SAM: $Y, SOM: $Z...", type: "textarea" as const },
  { id: "q5", field: "business_model", label: "Business model — how do you make money?", placeholder: "Pricing, revenue model, unit economics...", type: "textarea" as const },
  { id: "q6", field: "traction", label: "Current traction", sublabel: "Revenue, users, growth rate, key partnerships", placeholder: "Share your best metrics...", type: "textarea" as const },
  { id: "q7", field: "funding_round", label: "Funding round details", sublabel: "Amount, use of funds, timeline", placeholder: "Raising $X for Y purpose, target close...", type: "textarea" as const },
  { id: "q8", field: "team", label: "Team — founders and key hires", sublabel: "Relevant backgrounds", placeholder: "Founder names, roles, and relevant experience...", type: "textarea" as const },
  { id: "q9", field: "competitive_landscape", label: "Competitive landscape", sublabel: "Who else is solving this?", placeholder: "List competitors and how you differ...", type: "textarea" as const },
  { id: "q10", field: "unfair_advantage", label: "Unfair advantage", sublabel: "What do you have that competitors don't?", placeholder: "Technology, data, network, team...", type: "textarea" as const },
  { id: "q11", field: "previous_funding", label: "Previous funding (if any)", placeholder: "Amount, investors, date...", type: "textarea" as const },
  { id: "q12", field: "target_investor_type", label: "Target investor type", type: "select" as const, options: ["vc", "angel", "corporate", "family_office"] },
  { id: "q13", field: "geography", label: "Geography preference", type: "select" as const, options: ["us", "eu", "mena", "global"] },
  { id: "q14", field: "stage", label: "Stage", type: "select" as const, options: ["pre-seed", "seed", "series-a"] },
  { id: "q15", field: "existing_conversations", label: "Specific investors you're already in conversation with?", placeholder: "List any warm intros or active conversations...", type: "textarea" as const },
];

export const OUTREACH_COLUMNS = [
  { id: "not_contacted", label: "Not Contacted", color: "text-muted" },
  { id: "emailed", label: "Emailed", color: "text-signal" },
  { id: "responded", label: "Responded", color: "text-signal" },
  { id: "meeting", label: "Meeting", color: "text-signal" },
  { id: "pass", label: "Pass", color: "text-muted" },
  { id: "active", label: "Active", color: "text-signal" },
] as const;

export const VC_QUESTIONS = [
  "What's your moat?",
  "How do you acquire customers?",
  "What's your churn rate?",
  "Why now?",
  "What happens if Google/Microsoft builds this?",
  "How big can this get?",
  "What's your burn rate and runway?",
  "Who are your competitors and why will you win?",
  "What's your cap table look like?",
  "Why are you the right team to build this?",
  "What's your gross margin?",
  "How do you price your product?",
  "What's your sales cycle length?",
  "What metrics do you track weekly?",
  "What would you do with this funding?",
];
