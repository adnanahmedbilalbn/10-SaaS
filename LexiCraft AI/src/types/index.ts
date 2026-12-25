export type SubscriptionTier = "solo" | "professional" | "firm" | null;
export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled" | "incomplete" | null;
export type DocumentStatus = "draft" | "sent" | "signed" | "executed";
export type DocumentCategory =
  | "business"
  | "employment"
  | "corporate"
  | "real-estate"
  | "ip-digital";

export interface SessionUser {
  id: string;
  email: string;
  full_name: string;
  company: string;
  email_verified: boolean;
  subscription_tier: SubscriptionTier;
  subscription_status: SubscriptionStatus;
  subscription_expires_at: string | null;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  is_demo: boolean;
  created_at: string;
  documents_used_this_month: number;
}

export interface ApiKeys {
  anthropic_key?: string;
  docusign_integration_key?: string;
  docusign_account_id?: string;
  courtlistener_token?: string;
  resend_api_key?: string;
  stripe_secret?: string;
}

export interface DocumentQuestion {
  id: string;
  question: string;
  type: "choice" | "text" | "checkbox" | "state";
  options?: string[];
  placeholder?: string;
  conditional?: { field: string; value: string };
}

export interface DocumentTemplate {
  id: string;
  name: string;
  category: DocumentCategory;
  description: string;
  popular?: boolean;
  questions: DocumentQuestion[];
}

export interface DocumentSection {
  id: string;
  title: string;
  content: string;
  confidence?: "high" | "medium" | "low";
}

export interface LegalDocument {
  id: string;
  user_id: string;
  name: string;
  type: string;
  type_id: string;
  jurisdiction: string;
  status: DocumentStatus;
  sections: DocumentSection[];
  interview_answers: Record<string, string | string[]>;
  risk_flags: string[];
  created_at: string;
  updated_at: string;
  signed_at: string | null;
  signers: { email: string; name: string; status: "pending" | "signed" }[];
}

export interface ClauseItem {
  id: string;
  title: string;
  category: string;
  content: string;
  explanation: string;
  tags: string[];
}

export interface CaseLawResult {
  id: number;
  case_name: string;
  court: string;
  date_filed: string;
  snippet: string;
  url: string;
}
