# ClassroomOS AI — Production Deployment

## Setup

1. Create Supabase project and run `supabase/migrations/001_initial_schema.sql`
2. Set redirect URL: `{APP_URL}/auth/callback`
3. Copy `.env.example` → `.env.local` and fill all keys

## Required env vars

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_APP_URL` (e.g. `http://localhost:3001`)
- `ANTHROPIC_API_KEY` for AI tutor/lessons
- `STRIPE_*` for teacher billing (classroom/school plans)
- `DEMO_TEACHER_EMAIL`, `DEMO_TEACHER_PASSWORD`, `DEMO_STUDENT_EMAIL`, `DEMO_STUDENT_PASSWORD`

## Stripe webhook

`POST /api/billing/webhook` — events: `checkout.session.completed`, `customer.subscription.deleted`

## What's persisted

- Teacher accounts, classes, student roster
- Curriculum (concepts, placement questions, practice problems)
- Placement test results and mastery maps
- Practice attempts

## Dev fallback

Without Supabase env vars, app uses in-memory mock data (not for production).
