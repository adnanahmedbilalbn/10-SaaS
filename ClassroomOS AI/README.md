# ClassroomOS AI

The intelligent teaching assistant that knows every student individually.

## Quick Start

```bash
cd "ClassroomOS AI"
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Accounts

On the login page, use **Try Teacher Demo** or **Try Student Demo** — no credentials required.

| Role    | Dashboard route        |
|---------|------------------------|
| Teacher | `/teacher/dashboard`   |
| Student | `/student/dashboard`   |

## Environment Variables

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
|----------|---------|
| `ANTHROPIC_API_KEY` | Live Claude explanations, tutor, assessments |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `RESEND_API_KEY` | Weekly parent report emails |
| `STRIPE_SECRET_KEY` | School/district billing |

Without API keys, the app runs in **demo mode** with mock data and pre-written AI responses.

## Pages

### Teacher
- `/teacher/dashboard` — Class overview, stuck points, jump-in interventions
- `/teacher/student/[id]` — Concept map, activity log, send encouragement
- `/teacher/analytics` — Progress charts, heatmaps, parent reports

### Student
- `/student/dashboard` — Learning journey, streak, today's path
- `/student/learn/[conceptId]` — Adaptive lessons + practice problems
- `/student/tutor` — Socratic AI tutor chat
- `/student/placement` — Adaptive placement assessment

## Tech Stack

Next.js 14 · Supabase · Claude API · Desmos · Recharts · Resend · Stripe

## Design

**Chalk & Sage** theme — Deep Chalkboard `#0A1A0F` with Fresh Sage `#4ADE80` accents. Warm yellow `#FCD34D` for "needs work" (never red).
