export type ProjectStatus = "processing" | "spec_ready" | "exported";

export type MeetingType = "discovery" | "planning" | "design" | "retrospective";

export type Priority = "P0" | "P1" | "P2";

export type SubscriptionTier = "starter" | "team" | "enterprise" | null;

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "canceled"
  | "expired"
  | "none";

export interface SessionUser {
  id: string;
  email: string;
  full_name: string;
  company: string;
  subscription_tier: SubscriptionTier;
  subscription_status: SubscriptionStatus;
  subscription_expires_at: string | null;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  is_demo: boolean;
  created_at: string;
}

export interface FunctionalRequirement {
  id: string;
  priority: Priority;
  owner?: string;
  description: string;
}

export interface UserStory {
  id: string;
  story: string;
  acceptanceCriteria: string[];
}

export interface DataEntity {
  name: string;
  fields: string[];
}

export interface ApiEndpoint {
  method: string;
  path: string;
  description: string;
}

export interface Diagram {
  id: string;
  title: string;
  mermaidCode: string;
}

export interface TranscriptSegment {
  timestamp: string;
  speaker: string;
  text: string;
}

export interface ProjectSpec {
  overview: string;
  functionalRequirements: FunctionalRequirement[];
  userStories: UserStory[];
  dataEntities: DataEntity[];
  apiEndpoints: ApiEndpoint[];
  openQuestions: string[];
  decisions: string[];
  outOfScope: string[];
  diagrams: Diagram[];
}

export interface Project {
  id: string;
  user_id: string;
  name: string;  fileName: string;
  meetingDate: string;
  duration: string;
  status: ProjectStatus;
  meetingType?: MeetingType;
  attendees?: string[];
  transcript: TranscriptSegment[];
  spec: ProjectSpec;
}

export interface ProcessingStep {
  id: number;
  label: string;
  status: "pending" | "active" | "done";
  progress: number;
}
