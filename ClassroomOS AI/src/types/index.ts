export type UserRole = "teacher" | "student";

export type StudentStatus =
  | "active"
  | "ahead"
  | "on_track"
  | "needs_attention"
  | "offline";

export type ConceptStatus = "mastered" | "in_progress" | "not_started" | "struggling";

export type NextAction = "practice-more" | "advance" | "remediate-prerequisite";

export interface SessionUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  grade_level?: number;
  subject?: string;
  class_id?: string;
  avatar_url?: string;
  streak?: number;
  is_demo: boolean;
  created_at: string;
  subscription_tier?: "classroom" | "school" | "district" | null;
  subscription_status?: string | null;
  subscription_expires_at?: string | null;
  trial_ends_at?: string | null;
  stripe_customer_id?: string | null;
}

export interface Concept {
  id: string;
  name: string;
  subject: string;
  grade: number;
  prerequisites: string[];
  description: string;
  isVisual?: boolean;
  desmosExpression?: string;
}

export interface ConceptMastery {
  concept_id: string;
  status: ConceptStatus;
  mastery: number;
  specific_gap?: string;
  attempts: number;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  grade: number;
  subjects: string[];
  avatar_url: string;
  status: StudentStatus;
  streak: number;
  last_active: string;
  current_concept?: string;
  class_id: string;
  concept_mastery: ConceptMastery[];
  recent_sessions: SessionLog[];
  parent_email?: string;
}

export interface SessionLog {
  id: string;
  date: string;
  concepts: string[];
  performance: number;
  time_minutes: number;
  quiz_score?: number;
}

export interface StuckPoint {
  concept: string;
  student_count: number;
  specific_gap: string;
}

export interface PracticeProblem {
  id: string;
  concept_id: string;
  question: string;
  answer: string;
  hint: string;
  explanation: string;
  type: "multiple_choice" | "numeric" | "text";
  options?: string[];
}

export interface ProblemAttempt {
  problem_id: string;
  student_answer: string;
  correct: boolean;
  timestamp: string;
}

export interface AdaptiveAssessment {
  masteryCurrent: number;
  readyToAdvance: boolean;
  specificGap: string | null;
  nextAction: NextAction;
}

export interface PlacementQuestion {
  id: string;
  concept_id: string;
  question: string;
  options: string[];
  correct_index: number;
  difficulty: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface ClassAnalytics {
  class_average_progress: { concept: string; average: number }[];
  time_on_task: { student: string; minutes: number }[];
  difficulty_heatmap: { concept: string; difficulty: number; student_count: number }[];
  weekly_progress: number;
}

export interface DashboardSnapshot {
  concepts_in_practice: { concept: string; count: number }[];
  stuck_points: StuckPoint[];
}

export interface LessonContent {
  title: string;
  explanation: string;
  previous_struggle?: string;
  visual_note?: string;
}

export interface WeeklyReport {
  student_name: string;
  parent_email: string;
  concepts_mastered: string[];
  concepts_in_progress: string[];
  time_spent_minutes: number;
  encouragement: string;
}
