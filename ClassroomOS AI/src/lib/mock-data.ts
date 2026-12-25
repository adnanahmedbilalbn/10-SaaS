import type {
  Concept,
  Student,
  PracticeProblem,
  PlacementQuestion,
  DashboardSnapshot,
  ClassAnalytics,
  SessionUser,
} from "@/types";

export const DEMO_CLASS_ID = "class-math-7a";

export const CONCEPTS: Concept[] = [
  {
    id: "fraction-basics",
    name: "Fraction Basics",
    subject: "Math",
    grade: 7,
    prerequisites: [],
    description: "Understanding numerators, denominators, and equivalent fractions.",
  },
  {
    id: "fraction-addition",
    name: "Fraction Addition",
    subject: "Math",
    grade: 7,
    prerequisites: ["fraction-basics"],
    description: "Adding fractions with like and unlike denominators.",
  },
  {
    id: "fraction-multiplication",
    name: "Fraction Multiplication",
    subject: "Math",
    grade: 7,
    prerequisites: ["fraction-basics"],
    description: "Multiplying fractions and simplifying results.",
  },
  {
    id: "fraction-division",
    name: "Fraction Division",
    subject: "Math",
    grade: 7,
    prerequisites: ["fraction-multiplication"],
    description: "Dividing fractions using the reciprocal rule.",
    isVisual: true,
    desmosExpression: "y=\\frac{1}{x}",
  },
  {
    id: "mixed-numbers",
    name: "Mixed Numbers",
    subject: "Math",
    grade: 7,
    prerequisites: ["fraction-basics"],
    description: "Converting between improper fractions and mixed numbers.",
  },
  {
    id: "mixed-number-division",
    name: "Mixed Number Division",
    subject: "Math",
    grade: 7,
    prerequisites: ["fraction-division", "mixed-numbers"],
    description: "Dividing fractions that include mixed numbers.",
    isVisual: true,
  },
  {
    id: "ratio-proportions",
    name: "Ratios & Proportions",
    subject: "Math",
    grade: 7,
    prerequisites: ["fraction-basics"],
    description: "Setting up and solving proportional relationships.",
  },
  {
    id: "percent-fractions",
    name: "Percents & Fractions",
    subject: "Math",
    grade: 7,
    prerequisites: ["fraction-basics", "ratio-proportions"],
    description: "Converting between percents, fractions, and decimals.",
  },
];

export const MOCK_STUDENTS: Student[] = [
  {
    id: "student-1",
    name: "Maya Chen",
    email: "maya@student.edu",
    grade: 7,
    subjects: ["Math"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Maya",
    status: "active",
    streak: 12,
    last_active: new Date().toISOString(),
    current_concept: "fraction-division",
    class_id: DEMO_CLASS_ID,
    parent_email: "parent.chen@email.com",
    concept_mastery: [
      { concept_id: "fraction-basics", status: "mastered", mastery: 95, attempts: 8 },
      { concept_id: "fraction-addition", status: "mastered", mastery: 88, attempts: 12 },
      { concept_id: "fraction-multiplication", status: "mastered", mastery: 82, attempts: 10 },
      { concept_id: "fraction-division", status: "in_progress", mastery: 55, attempts: 6 },
      { concept_id: "mixed-numbers", status: "mastered", mastery: 90, attempts: 7 },
      { concept_id: "mixed-number-division", status: "not_started", mastery: 0, attempts: 0 },
      { concept_id: "ratio-proportions", status: "in_progress", mastery: 40, attempts: 4 },
      { concept_id: "percent-fractions", status: "not_started", mastery: 0, attempts: 0 },
    ],
    recent_sessions: [
      { id: "s1", date: "2026-06-20", concepts: ["Fraction Division"], performance: 72, time_minutes: 28, quiz_score: 75 },
      { id: "s2", date: "2026-06-19", concepts: ["Fraction Multiplication"], performance: 85, time_minutes: 22, quiz_score: 88 },
      { id: "s3", date: "2026-06-18", concepts: ["Mixed Numbers"], performance: 90, time_minutes: 18, quiz_score: 92 },
      { id: "s4", date: "2026-06-17", concepts: ["Fraction Addition"], performance: 78, time_minutes: 25 },
      { id: "s5", date: "2026-06-16", concepts: ["Fraction Basics"], performance: 95, time_minutes: 15, quiz_score: 100 },
    ],
  },
  {
    id: "student-2",
    name: "Jordan Williams",
    email: "jordan@student.edu",
    grade: 7,
    subjects: ["Math"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jordan",
    status: "needs_attention",
    streak: 3,
    last_active: new Date(Date.now() - 3600000).toISOString(),
    current_concept: "mixed-number-division",
    class_id: DEMO_CLASS_ID,
    parent_email: "parent.williams@email.com",
    concept_mastery: [
      { concept_id: "fraction-basics", status: "mastered", mastery: 92, attempts: 6 },
      { concept_id: "fraction-addition", status: "mastered", mastery: 85, attempts: 9 },
      { concept_id: "fraction-multiplication", status: "mastered", mastery: 78, attempts: 11 },
      { concept_id: "fraction-division", status: "mastered", mastery: 80, attempts: 14 },
      { concept_id: "mixed-numbers", status: "mastered", mastery: 75, attempts: 8 },
      {
        concept_id: "mixed-number-division",
        status: "struggling",
        mastery: 35,
        attempts: 9,
        specific_gap: "Incorrectly applying the reciprocal rule when dividing mixed numbers — flipping only the fraction part instead of converting to improper fraction first",
      },
      { concept_id: "ratio-proportions", status: "not_started", mastery: 0, attempts: 0 },
      { concept_id: "percent-fractions", status: "not_started", mastery: 0, attempts: 0 },
    ],
    recent_sessions: [
      { id: "s1", date: "2026-06-20", concepts: ["Mixed Number Division"], performance: 40, time_minutes: 35, quiz_score: 45 },
      { id: "s2", date: "2026-06-19", concepts: ["Mixed Number Division"], performance: 38, time_minutes: 40, quiz_score: 42 },
      { id: "s3", date: "2026-06-18", concepts: ["Fraction Division"], performance: 70, time_minutes: 30 },
    ],
  },
  {
    id: "student-3",
    name: "Aisha Patel",
    email: "aisha@student.edu",
    grade: 7,
    subjects: ["Math"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aisha",
    status: "ahead",
    streak: 21,
    last_active: new Date().toISOString(),
    current_concept: "percent-fractions",
    class_id: DEMO_CLASS_ID,
    parent_email: "parent.patel@email.com",
    concept_mastery: CONCEPTS.map((c, i) => ({
      concept_id: c.id,
      status: i < 6 ? "mastered" : "in_progress",
      mastery: i < 6 ? 90 + Math.floor(Math.random() * 10) : 65,
      attempts: 5 + i,
    })) as Student["concept_mastery"],
    recent_sessions: [
      { id: "s1", date: "2026-06-20", concepts: ["Percents & Fractions"], performance: 88, time_minutes: 20, quiz_score: 90 },
      { id: "s2", date: "2026-06-19", concepts: ["Ratios & Proportions"], performance: 92, time_minutes: 18, quiz_score: 95 },
    ],
  },
  {
    id: "student-4",
    name: "Marcus Johnson",
    email: "marcus@student.edu",
    grade: 7,
    subjects: ["Math"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus",
    status: "on_track",
    streak: 7,
    last_active: new Date(Date.now() - 7200000).toISOString(),
    current_concept: "fraction-multiplication",
    class_id: DEMO_CLASS_ID,
    parent_email: "parent.johnson@email.com",
    concept_mastery: [
      { concept_id: "fraction-basics", status: "mastered", mastery: 88, attempts: 7 },
      { concept_id: "fraction-addition", status: "mastered", mastery: 80, attempts: 10 },
      { concept_id: "fraction-multiplication", status: "in_progress", mastery: 60, attempts: 5 },
      { concept_id: "fraction-division", status: "not_started", mastery: 0, attempts: 0 },
      { concept_id: "mixed-numbers", status: "in_progress", mastery: 45, attempts: 3 },
      { concept_id: "mixed-number-division", status: "not_started", mastery: 0, attempts: 0 },
      { concept_id: "ratio-proportions", status: "not_started", mastery: 0, attempts: 0 },
      { concept_id: "percent-fractions", status: "not_started", mastery: 0, attempts: 0 },
    ],
    recent_sessions: [
      { id: "s1", date: "2026-06-20", concepts: ["Fraction Multiplication"], performance: 65, time_minutes: 25 },
    ],
  },
  {
    id: "student-5",
    name: "Emma Rodriguez",
    email: "emma@student.edu",
    grade: 7,
    subjects: ["Math"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Emma",
    status: "needs_attention",
    streak: 1,
    last_active: new Date(Date.now() - 86400000).toISOString(),
    current_concept: "fraction-addition",
    class_id: DEMO_CLASS_ID,
    parent_email: "parent.rodriguez@email.com",
    concept_mastery: [
      { concept_id: "fraction-basics", status: "mastered", mastery: 70, attempts: 15 },
      {
        concept_id: "fraction-addition",
        status: "struggling",
        mastery: 30,
        attempts: 12,
        specific_gap: "Finding common denominators — adds numerators without converting unlike denominators first",
      },
      { concept_id: "fraction-multiplication", status: "not_started", mastery: 0, attempts: 0 },
      { concept_id: "fraction-division", status: "not_started", mastery: 0, attempts: 0 },
      { concept_id: "mixed-numbers", status: "not_started", mastery: 0, attempts: 0 },
      { concept_id: "mixed-number-division", status: "not_started", mastery: 0, attempts: 0 },
      { concept_id: "ratio-proportions", status: "not_started", mastery: 0, attempts: 0 },
      { concept_id: "percent-fractions", status: "not_started", mastery: 0, attempts: 0 },
    ],
    recent_sessions: [
      { id: "s1", date: "2026-06-19", concepts: ["Fraction Addition"], performance: 35, time_minutes: 30, quiz_score: 40 },
    ],
  },
  {
    id: "student-6",
    name: "Tyler Brooks",
    email: "tyler@student.edu",
    grade: 7,
    subjects: ["Math"],
    avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Tyler",
    status: "offline",
    streak: 0,
    last_active: new Date(Date.now() - 259200000).toISOString(),
    current_concept: "fraction-basics",
    class_id: DEMO_CLASS_ID,
    parent_email: "parent.brooks@email.com",
    concept_mastery: CONCEPTS.map((c) => ({
      concept_id: c.id,
      status: c.id === "fraction-basics" ? "in_progress" : "not_started",
      mastery: c.id === "fraction-basics" ? 25 : 0,
      attempts: c.id === "fraction-basics" ? 2 : 0,
    })) as Student["concept_mastery"],
    recent_sessions: [],
  },
];

export const MOCK_TEACHER: SessionUser = {
  id: "teacher-1",
  email: "teacher@classroomos.edu",
  full_name: "Sarah Mitchell",
  role: "teacher",
  class_id: DEMO_CLASS_ID,
  subject: "Math",
  is_demo: true,
  created_at: "2026-01-15T00:00:00Z",
};

export const MOCK_STUDENT_USER: SessionUser = {
  id: "student-1",
  email: "maya@student.edu",
  full_name: "Maya Chen",
  role: "student",
  grade_level: 7,
  subject: "Math",
  class_id: DEMO_CLASS_ID,
  avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Maya",
  streak: 12,
  is_demo: true,
  created_at: "2026-01-15T00:00:00Z",
};

export const DASHBOARD_SNAPSHOT: DashboardSnapshot = {
  concepts_in_practice: [
    { concept: "Fraction Division", count: 4 },
    { concept: "Mixed Number Division", count: 2 },
    { concept: "Fraction Addition", count: 1 },
    { concept: "Fraction Multiplication", count: 3 },
  ],
  stuck_points: [
    {
      concept: "Mixed Number Division",
      student_count: 2,
      specific_gap: "Incorrectly applying reciprocal rule with mixed numbers",
    },
    {
      concept: "Fraction Addition",
      student_count: 1,
      specific_gap: "Adding numerators without finding common denominators",
    },
    {
      concept: "Fraction Multiplication",
      student_count: 1,
      specific_gap: "Forgetting to simplify before multiplying",
    },
  ],
};

export const CLASS_ANALYTICS: ClassAnalytics = {
  class_average_progress: CONCEPTS.map((c) => ({
    concept: c.name,
    average: Math.floor(40 + Math.random() * 50),
  })),
  time_on_task: MOCK_STUDENTS.filter((s) => s.status !== "offline").map((s) => ({
    student: s.name.split(" ")[0],
    minutes: 15 + Math.floor(Math.random() * 35),
  })),
  difficulty_heatmap: CONCEPTS.map((c) => ({
    concept: c.name,
    difficulty: Math.floor(30 + Math.random() * 60),
    student_count: Math.floor(1 + Math.random() * 5),
  })),
  weekly_progress: 68,
};

export const PRACTICE_PROBLEMS: Record<string, PracticeProblem[]> = {
  "fraction-division": [
    {
      id: "fd-1",
      concept_id: "fraction-division",
      question: "What is 3/4 ÷ 1/2?",
      answer: "3/2",
      hint: "Remember: dividing by a fraction means multiplying by its reciprocal.",
      explanation: "3/4 ÷ 1/2 = 3/4 × 2/1 = 6/4 = 3/2",
      type: "text",
    },
    {
      id: "fd-2",
      concept_id: "fraction-division",
      question: "What is 2/3 ÷ 4/5?",
      answer: "5/6",
      hint: "Flip the second fraction (the divisor) and multiply.",
      explanation: "2/3 ÷ 4/5 = 2/3 × 5/4 = 10/12 = 5/6",
      type: "text",
    },
    {
      id: "fd-3",
      concept_id: "fraction-division",
      question: "What is 1/2 ÷ 1/4?",
      answer: "2",
      hint: "How many quarters fit into a half?",
      explanation: "1/2 ÷ 1/4 = 1/2 × 4/1 = 4/2 = 2",
      type: "numeric",
    },
  ],
  "mixed-number-division": [
    {
      id: "mnd-1",
      concept_id: "mixed-number-division",
      question: "What is 2 1/2 ÷ 1/3?",
      answer: "15/2",
      hint: "First convert 2 1/2 to an improper fraction (5/2), then apply the reciprocal rule.",
      explanation: "2 1/2 = 5/2. Then 5/2 ÷ 1/3 = 5/2 × 3/1 = 15/2",
      type: "text",
    },
    {
      id: "mnd-2",
      concept_id: "mixed-number-division",
      question: "What is 1 3/4 ÷ 2/3?",
      answer: "21/8",
      hint: "Convert 1 3/4 to 7/4 first, then multiply by 3/2.",
      explanation: "1 3/4 = 7/4. 7/4 ÷ 2/3 = 7/4 × 3/2 = 21/8",
      type: "text",
    },
  ],
  "fraction-addition": [
    {
      id: "fa-1",
      concept_id: "fraction-addition",
      question: "What is 1/4 + 1/4?",
      answer: "1/2",
      hint: "Same denominators — just add the numerators.",
      explanation: "1/4 + 1/4 = 2/4 = 1/2",
      type: "text",
    },
    {
      id: "fa-2",
      concept_id: "fraction-addition",
      question: "What is 1/3 + 1/6?",
      answer: "1/2",
      hint: "Find a common denominator first. What's the LCD of 3 and 6?",
      explanation: "1/3 = 2/6. So 2/6 + 1/6 = 3/6 = 1/2",
      type: "text",
    },
  ],
  "fraction-basics": [
    {
      id: "fb-1",
      concept_id: "fraction-basics",
      question: "Which fraction is equivalent to 2/4?",
      answer: "1/2",
      hint: "Divide both numerator and denominator by the same number.",
      explanation: "2/4 = 1/2 (divide both by 2)",
      type: "text",
      options: ["1/3", "1/2", "2/3", "3/4"],
    },
  ],
};

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "pq-1",
    concept_id: "fraction-basics",
    question: "What does the denominator of a fraction represent?",
    options: ["The number of parts we have", "The total number of equal parts", "The whole number", "The answer"],
    correct_index: 1,
    difficulty: 1,
  },
  {
    id: "pq-2",
    concept_id: "fraction-basics",
    question: "Which is equivalent to 3/6?",
    options: ["1/3", "1/2", "2/3", "3/4"],
    correct_index: 1,
    difficulty: 2,
  },
  {
    id: "pq-3",
    concept_id: "fraction-addition",
    question: "What is 1/5 + 2/5?",
    options: ["3/10", "3/5", "2/5", "1/5"],
    correct_index: 1,
    difficulty: 2,
  },
  {
    id: "pq-4",
    concept_id: "fraction-addition",
    question: "What is 1/2 + 1/4?",
    options: ["2/6", "3/4", "2/4", "1/3"],
    correct_index: 1,
    difficulty: 3,
  },
  {
    id: "pq-5",
    concept_id: "fraction-multiplication",
    question: "What is 1/2 × 1/3?",
    options: ["1/6", "2/5", "1/5", "2/6"],
    correct_index: 0,
    difficulty: 3,
  },
  {
    id: "pq-6",
    concept_id: "fraction-division",
    question: "What is 1/2 ÷ 1/4?",
    options: ["1/8", "2", "1/2", "4"],
    correct_index: 1,
    difficulty: 4,
  },
  {
    id: "pq-7",
    concept_id: "mixed-numbers",
    question: "Convert 2 1/3 to an improper fraction.",
    options: ["5/3", "7/3", "6/3", "3/7"],
    correct_index: 1,
    difficulty: 4,
  },
  {
    id: "pq-8",
    concept_id: "mixed-number-division",
    question: "What is 1 1/2 ÷ 1/4?",
    options: ["3/8", "6", "2", "3/4"],
    correct_index: 1,
    difficulty: 5,
  },
];

export const LESSON_EXPLANATIONS: Record<string, string> = {
  "fraction-division": `When you divide fractions, you're asking: "How many times does the second fraction fit into the first?"

The key insight is the **reciprocal rule**: dividing by a fraction is the same as multiplying by its flip (reciprocal).

For example, to divide 3/4 by 1/2:
- Flip 1/2 to get 2/1
- Multiply: 3/4 × 2/1 = 6/4 = 3/2

Think of it like this: if you have three-quarters of a pizza and each serving is half a pizza, you have enough for 1.5 servings.`,

  "mixed-number-division": `Dividing with mixed numbers requires one extra step before using the reciprocal rule.

**Step 1:** Convert the mixed number to an improper fraction.
- 2 1/2 = (2×2 + 1)/2 = 5/2

**Step 2:** Apply the reciprocal rule.
- 5/2 ÷ 1/3 = 5/2 × 3/1 = 15/2

The most common mistake is flipping only part of the mixed number. Always convert to an improper fraction first!`,

  "fraction-addition": `Adding fractions works differently depending on whether the denominators match.

**Same denominators:** Just add the numerators.
- 1/4 + 2/4 = 3/4

**Different denominators:** Find a common denominator first.
- 1/3 + 1/6 → convert 1/3 to 2/6 → 2/6 + 1/6 = 3/6 = 1/2

The LCD (Least Common Denominator) is your best friend here.`,
};

export function getConceptById(id: string): Concept | undefined {
  return CONCEPTS.find((c) => c.id === id);
}

export function getStudentById(id: string): Student | undefined {
  return MOCK_STUDENTS.find((s) => s.id === id);
}

export function getProblemsForConcept(conceptId: string): PracticeProblem[] {
  return PRACTICE_PROBLEMS[conceptId] || PRACTICE_PROBLEMS["fraction-division"] || [];
}

export function getStatusLabel(status: Student["status"]): string {
  const labels: Record<Student["status"], string> = {
    active: "Active now",
    ahead: "Ahead",
    on_track: "On track",
    needs_attention: "Needs attention",
    offline: "Not logged in",
  };
  return labels[status];
}

export function getJourneyProgress(student: Student): { completed: number; total: number; current: string } {
  const mastered = student.concept_mastery.filter((m) => m.status === "mastered").length;
  const current = student.concept_mastery.find((m) => m.status === "in_progress" || m.status === "struggling");
  const currentConcept = current ? getConceptById(current.concept_id)?.name || "Getting started" : "Getting started";
  return { completed: mastered, total: CONCEPTS.length, current: currentConcept };
}

export function getRecommendedConcepts(student: Student): string[] {
  return student.concept_mastery
    .filter((m) => m.status === "in_progress" || m.status === "struggling")
    .slice(0, 2)
    .map((m) => getConceptById(m.concept_id)?.name || m.concept_id);
}
