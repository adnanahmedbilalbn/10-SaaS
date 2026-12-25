import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  CONCEPTS,
  MOCK_STUDENTS,
  MOCK_STUDENT_USER,
  MOCK_TEACHER,
  PLACEMENT_QUESTIONS,
  PRACTICE_PROBLEMS,
  DASHBOARD_SNAPSHOT,
  CLASS_ANALYTICS,
} from "@/lib/mock-data";
import type {
  Concept,
  ConceptMastery,
  DashboardSnapshot,
  ClassAnalytics,
  PlacementQuestion,
  PracticeProblem,
  SessionUser,
  Student,
  WeeklyReport,
} from "@/types";

type ProfileRow = {
  id: string;
  email: string;
  full_name: string;
  role: "teacher" | "student";
  grade_level: number | null;
  subject: string | null;
  class_id: string | null;
  avatar_url: string | null;
  streak: number | null;
  student_record_id: string | null;
  is_demo: boolean;
  subscription_tier: string | null;
  subscription_status: string | null;
  subscription_expires_at: string | null;
  trial_ends_at: string | null;
  stripe_customer_id: string | null;
  created_at: string;
};

function rowToStudent(row: Record<string, unknown>): Student {
  return {
    id: row.id as string,
    name: row.name as string,
    email: row.email as string,
    grade: row.grade as number,
    subjects: (row.subjects as string[]) || [],
    avatar_url: (row.avatar_url as string) || "",
    status: row.status as Student["status"],
    streak: row.streak as number,
    last_active: (row.last_active as string) || new Date().toISOString(),
    current_concept: (row.current_concept as string) || undefined,
    class_id: row.class_id as string,
    parent_email: (row.parent_email as string) || undefined,
    concept_mastery: (row.concept_mastery as ConceptMastery[]) || [],
    recent_sessions: (row.recent_sessions as Student["recent_sessions"]) || [],
  };
}

export function profileToSessionUser(profile: ProfileRow): SessionUser {
  return {
    id: profile.id,
    email: profile.email,
    full_name: profile.full_name,
    role: profile.role,
    grade_level: profile.grade_level ?? undefined,
    subject: profile.subject ?? undefined,
    class_id: profile.class_id ?? undefined,
    avatar_url: profile.avatar_url ?? undefined,
    streak: profile.streak ?? undefined,
    is_demo: profile.is_demo,
    created_at: profile.created_at,
    subscription_tier: profile.subscription_tier as SessionUser["subscription_tier"],
    subscription_status: profile.subscription_status,
    subscription_expires_at: profile.subscription_expires_at,
    trial_ends_at: profile.trial_ends_at,
    stripe_customer_id: profile.stripe_customer_id,
  };
}

export async function getProfileById(userId: string): Promise<ProfileRow | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("profiles").select("*").eq("id", userId).maybeSingle();
  return (data as ProfileRow) || null;
}

export async function getSessionUserFromAuth(): Promise<SessionUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const profile = await getProfileById(user.id);
  if (!profile) return null;
  return profileToSessionUser(profile);
}

export async function updateProfile(
  userId: string,
  updates: Partial<ProfileRow>
): Promise<SessionUser | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("profiles").update(updates).eq("id", userId).select("*").single();
  return data ? profileToSessionUser(data as ProfileRow) : null;
}

export async function getProfileByStripeCustomer(customerId: string): Promise<ProfileRow | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("profiles")
    .select("*")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  return (data as ProfileRow) || null;
}

export async function seedCurriculum(): Promise<void> {
  const admin = createAdminClient();
  const { count } = await admin.from("concepts").select("*", { count: "exact", head: true });
  if (count && count > 0) return;

  await admin.from("concepts").insert(
    CONCEPTS.map((c) => ({
      id: c.id,
      name: c.name,
      subject: c.subject,
      grade: c.grade,
      prerequisites: c.prerequisites,
      description: c.description,
      is_visual: c.isVisual ?? false,
      desmos_expression: c.desmosExpression ?? null,
    }))
  );

  await admin.from("placement_questions").insert(
    PLACEMENT_QUESTIONS.map((q) => ({
      id: q.id,
      concept_id: q.concept_id,
      question: q.question,
      options: q.options,
      correct_index: q.correct_index,
      difficulty: q.difficulty,
    }))
  );

  const problems = Object.values(PRACTICE_PROBLEMS).flat();
  await admin.from("practice_problems").insert(
    problems.map((p) => ({
      id: p.id,
      concept_id: p.concept_id,
      question: p.question,
      answer: p.answer,
      hint: p.hint,
      explanation: p.explanation,
      type: p.type,
      options: p.options ?? null,
    }))
  );
}

export async function seedClassForTeacher(teacherId: string): Promise<string> {
  const admin = createAdminClient();
  await seedCurriculum();

  const profile = await getProfileById(teacherId);
  if (profile?.class_id) return profile.class_id;

  const { data: classRow } = await admin
    .from("classes")
    .insert({
      name: "Math 7A",
      teacher_id: teacherId,
      subject: "Math",
      grade_level: 7,
    })
    .select("id")
    .single();

  if (!classRow) throw new Error("Failed to create class");

  await admin
    .from("profiles")
    .update({ class_id: classRow.id, subject: "Math", grade_level: 7 })
    .eq("id", teacherId);

  const students = MOCK_STUDENTS.map((s) => ({
    id: s.id,
    class_id: classRow.id,
    name: s.name,
    email: s.email,
    grade: s.grade,
    subjects: s.subjects,
    avatar_url: s.avatar_url,
    status: s.status,
    streak: s.streak,
    last_active: s.last_active,
    current_concept: s.current_concept,
    parent_email: s.parent_email,
    concept_mastery: s.concept_mastery,
    recent_sessions: s.recent_sessions,
  }));

  await admin.from("students").upsert(students);
  return classRow.id as string;
}

export async function setupStudentProfile(userId: string, fullName: string): Promise<void> {
  const admin = createAdminClient();
  const teacherProfile = await getProfileById(userId);
  if (!teacherProfile) return;

  if (teacherProfile.role === "teacher") {
    await seedClassForTeacher(userId);
    return;
  }

  const { data: teachers } = await admin.from("classes").select("id").limit(1);
  const classId = teachers?.[0]?.id;
  if (!classId) return;

  const studentId = `student-${userId.slice(0, 8)}`;
  await admin.from("students").upsert({
    id: studentId,
    class_id: classId,
    name: fullName,
    email: teacherProfile.email,
    grade: 7,
    subjects: ["Math"],
    avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fullName)}`,
    status: "active",
    streak: 1,
    last_active: new Date().toISOString(),
    concept_mastery: CONCEPTS.map((c) => ({
      concept_id: c.id,
      status: "not_started",
      mastery: 0,
      attempts: 0,
    })),
    recent_sessions: [],
  });

  await admin
    .from("profiles")
    .update({ class_id: classId, student_record_id: studentId, grade_level: 7 })
    .eq("id", userId);
}

export async function ensureDemoUsers(): Promise<{
  teacher: { email: string; password: string };
  student: { email: string; password: string };
}> {
  const teacherEmail = process.env.DEMO_TEACHER_EMAIL || "demo@classroomos.ai";
  const teacherPassword = process.env.DEMO_TEACHER_PASSWORD || "DemoClassroom2026!";
  const studentEmail = process.env.DEMO_STUDENT_EMAIL || "maya@student.edu";
  const studentPassword = process.env.DEMO_STUDENT_PASSWORD || "DemoStudent2026!";
  const admin = createAdminClient();
  await seedCurriculum();

  async function ensureUser(
    email: string,
    password: string,
    meta: Record<string, string>,
    demoPatch: Partial<ProfileRow>
  ) {
    const { data: existing } = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
    if (!existing) {
      const { data: created, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: meta,
      });
      if (error) throw error;
      if (!created.user) throw new Error("Failed to create user");
      await admin.from("profiles").update({ ...demoPatch, is_demo: true }).eq("id", created.user.id);
      return created.user.id;
    }
    await admin.from("profiles").update({ ...demoPatch, is_demo: true }).eq("id", existing.id);
    return existing.id;
  }

  const teacherId = await ensureUser(
    teacherEmail,
    teacherPassword,
    { full_name: MOCK_TEACHER.full_name, role: "teacher" },
    { full_name: MOCK_TEACHER.full_name, role: "teacher", subject: "Math" }
  );
  await seedClassForTeacher(teacherId);

  const studentId = await ensureUser(
    studentEmail,
    studentPassword,
    { full_name: MOCK_STUDENT_USER.full_name, role: "student" },
    {
      full_name: MOCK_STUDENT_USER.full_name,
      role: "student",
      student_record_id: "student-1",
      grade_level: 7,
    }
  );
  const classId = (await getProfileById(teacherId))?.class_id;
  if (classId) {
    await admin.from("profiles").update({ class_id: classId }).eq("id", studentId);
  }

  return {
    teacher: { email: teacherEmail, password: teacherPassword },
    student: { email: studentEmail, password: studentPassword },
  };
}

export async function getStudentsForTeacher(teacherId: string): Promise<Student[]> {
  const admin = createAdminClient();
  const profile = await getProfileById(teacherId);
  if (!profile?.class_id) {
    await seedClassForTeacher(teacherId);
  }
  const updated = await getProfileById(teacherId);
  if (!updated?.class_id) return [];

  const { data } = await admin.from("students").select("*").eq("class_id", updated.class_id);
  return (data || []).map((row) => rowToStudent(row));
}

export async function getStudentForTeacher(
  teacherId: string,
  studentId: string
): Promise<Student | null> {
  const students = await getStudentsForTeacher(teacherId);
  return students.find((s) => s.id === studentId) || null;
}

export async function getStudentForUser(userId: string): Promise<Student | null> {
  const profile = await getProfileById(userId);
  if (!profile?.student_record_id) return null;
  const admin = createAdminClient();
  const { data } = await admin.from("students").select("*").eq("id", profile.student_record_id).maybeSingle();
  return data ? rowToStudent(data) : null;
}

export async function getPlacementQuestions(): Promise<PlacementQuestion[]> {
  await seedCurriculum();
  const admin = createAdminClient();
  const { data } = await admin.from("placement_questions").select("*");
  if (!data?.length) return PLACEMENT_QUESTIONS;
  return data.map((q) => ({
    id: q.id,
    concept_id: q.concept_id,
    question: q.question,
    options: q.options as string[],
    correct_index: q.correct_index,
    difficulty: q.difficulty,
  }));
}

export async function getPracticeProblems(conceptId: string): Promise<PracticeProblem[]> {
  await seedCurriculum();
  const admin = createAdminClient();
  const { data } = await admin.from("practice_problems").select("*").eq("concept_id", conceptId);
  if (!data?.length) {
    return PRACTICE_PROBLEMS[conceptId] || PRACTICE_PROBLEMS["fraction-division"] || [];
  }
  return data.map((p) => ({
    id: p.id,
    concept_id: p.concept_id,
    question: p.question,
    answer: p.answer,
    hint: p.hint || "",
    explanation: p.explanation || "",
    type: p.type as PracticeProblem["type"],
    options: (p.options as string[]) || undefined,
  }));
}

export async function getConcepts(): Promise<Concept[]> {
  await seedCurriculum();
  const admin = createAdminClient();
  const { data } = await admin.from("concepts").select("*");
  if (!data?.length) return CONCEPTS;
  return data.map((c) => ({
    id: c.id,
    name: c.name,
    subject: c.subject,
    grade: c.grade,
    prerequisites: c.prerequisites || [],
    description: c.description,
    isVisual: c.is_visual,
    desmosExpression: c.desmos_expression,
  }));
}

export async function savePlacementResult(
  userId: string,
  answers: unknown,
  mastery: ConceptMastery[],
  startConcept: string
): Promise<void> {
  const admin = createAdminClient();
  await admin.from("placement_results").insert({
    user_id: userId,
    answers,
    mastery,
    start_concept: startConcept,
  });

  const profile = await getProfileById(userId);
  if (profile?.student_record_id) {
    await admin
      .from("students")
      .update({ concept_mastery: mastery, current_concept: startConcept })
      .eq("id", profile.student_record_id);
  }
}

export async function savePracticeAttempt(
  userId: string,
  conceptId: string,
  problemId: string,
  studentAnswer: string,
  correct: boolean
): Promise<void> {
  const admin = createAdminClient();
  await admin.from("practice_attempts").insert({
    user_id: userId,
    concept_id: conceptId,
    problem_id: problemId,
    student_answer: studentAnswer,
    correct,
  });
}

export function buildDashboardSnapshot(students: Student[]): DashboardSnapshot {
  if (!students.length) return DASHBOARD_SNAPSHOT;
  const inPractice: Record<string, number> = {};
  students.forEach((s) => {
    s.concept_mastery
      .filter((m) => m.status === "in_progress" || m.status === "struggling")
      .forEach((m) => {
        const name = CONCEPTS.find((c) => c.id === m.concept_id)?.name || m.concept_id;
        inPractice[name] = (inPractice[name] || 0) + 1;
      });
  });
  return {
    concepts_in_practice: Object.entries(inPractice).map(([concept, count]) => ({ concept, count })),
    stuck_points: DASHBOARD_SNAPSHOT.stuck_points,
  };
}

export function buildClassAnalytics(students: Student[]): ClassAnalytics {
  if (!students.length) return CLASS_ANALYTICS;
  return {
    ...CLASS_ANALYTICS,
    time_on_task: students.map((s) => ({
      student: s.name.split(" ")[0],
      minutes: s.recent_sessions.reduce((sum, sess) => sum + sess.time_minutes, 0),
    })),
  };
}

export function buildWeeklyReports(students: Student[]): WeeklyReport[] {
  return students.map((s) => ({
    student_name: s.name,
    parent_email: s.parent_email || `${s.name.split(" ")[0].toLowerCase()}@parent.email`,
    concepts_mastered: s.concept_mastery
      .filter((m) => m.status === "mastered")
      .map((m) => CONCEPTS.find((c) => c.id === m.concept_id)?.name || m.concept_id),
    concepts_in_progress: s.concept_mastery
      .filter((m) => m.status === "in_progress")
      .map((m) => CONCEPTS.find((c) => c.id === m.concept_id)?.name || m.concept_id),
    time_spent_minutes: s.recent_sessions.reduce((sum, sess) => sum + sess.time_minutes, 0),
    encouragement: `Great progress this week, ${s.name.split(" ")[0]}! Keep up the momentum.`,
  }));
}
