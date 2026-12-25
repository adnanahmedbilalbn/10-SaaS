import { isSupabaseConfigured } from "@/lib/supabase/config";
import type {
  Concept,
  ConceptMastery,
  ClassAnalytics,
  DashboardSnapshot,
  PlacementQuestion,
  PracticeProblem,
  SessionUser,
  Student,
  WeeklyReport,
} from "@/types";
import * as mock from "@/lib/mock-data";
import * as supabase from "./supabase-db";

export { isSupabaseConfigured };

export async function updateUser(
  userId: string,
  updates: Record<string, unknown>
): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) return supabase.updateProfile(userId, updates);
  const { getSessionUser } = await import("@/lib/auth/session");
  const current = await getSessionUser();
  if (!current || current.id !== userId) return null;
  return { ...current, ...updates } as SessionUser;
}

export async function getUserByStripeCustomer(customerId: string): Promise<SessionUser | null> {
  if (!isSupabaseConfigured()) return null;
  const profile = await supabase.getProfileByStripeCustomer(customerId);
  return profile ? supabase.profileToSessionUser(profile) : null;
}

export async function setupNewUser(userId: string, fullName: string, role: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabase.updateProfile(userId, { role: role as "teacher" | "student", full_name: fullName });
    await supabase.setupStudentProfile(userId, fullName);
  }
}

export async function ensureDemoUsers(role: "teacher" | "student") {
  if (isSupabaseConfigured()) return supabase.ensureDemoUsers();
  return null;
}

export function getDemoUser(role: "teacher" | "student"): SessionUser {
  return role === "student" ? mock.MOCK_STUDENT_USER : mock.MOCK_TEACHER;
}

export async function getStudentsForTeacher(teacherId: string): Promise<Student[]> {
  if (isSupabaseConfigured()) return supabase.getStudentsForTeacher(teacherId);
  return mock.MOCK_STUDENTS;
}

export async function getStudent(
  teacherId: string,
  studentId: string
): Promise<Student | null> {
  if (isSupabaseConfigured()) return supabase.getStudentForTeacher(teacherId, studentId);
  return mock.getStudentById(studentId) || null;
}

export async function getStudentForUser(userId: string): Promise<Student | null> {
  if (isSupabaseConfigured()) return supabase.getStudentForUser(userId);
  return mock.MOCK_STUDENTS[0];
}

export async function getPlacementQuestions(): Promise<PlacementQuestion[]> {
  if (isSupabaseConfigured()) return supabase.getPlacementQuestions();
  return mock.PLACEMENT_QUESTIONS;
}

export async function getPracticeProblems(conceptId: string): Promise<PracticeProblem[]> {
  if (isSupabaseConfigured()) return supabase.getPracticeProblems(conceptId);
  return mock.getProblemsForConcept(conceptId);
}

export async function getConcepts(): Promise<Concept[]> {
  if (isSupabaseConfigured()) return supabase.getConcepts();
  return mock.CONCEPTS;
}

export async function savePlacementResult(
  userId: string,
  answers: unknown,
  mastery: ConceptMastery[],
  startConcept: string
): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabase.savePlacementResult(userId, answers, mastery, startConcept);
  }
}

export async function savePracticeAttempt(
  userId: string,
  conceptId: string,
  problemId: string,
  answer: string,
  correct: boolean
): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabase.savePracticeAttempt(userId, conceptId, problemId, answer, correct);
  }
}

export function getDashboardSnapshot(students: Student[]): DashboardSnapshot {
  if (isSupabaseConfigured()) return supabase.buildDashboardSnapshot(students);
  return mock.DASHBOARD_SNAPSHOT;
}

export function getClassAnalytics(students: Student[]): ClassAnalytics {
  if (isSupabaseConfigured()) return supabase.buildClassAnalytics(students);
  return mock.CLASS_ANALYTICS;
}

export function getWeeklyReports(students: Student[]): WeeklyReport[] {
  return supabase.buildWeeklyReports(students);
}

export function getConceptById(id: string): Concept | undefined {
  return mock.getConceptById(id);
}

export function getStudentByIdMock(id: string): Student | undefined {
  return mock.getStudentById(id);
}
