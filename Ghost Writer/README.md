# GhostWriter AI

Premium AI ghostwriting SaaS for thought leaders, executives, and creators.

## Tech Stack

- **Next.js 14** — App Router, Server Actions
- **Supabase** — Auth, PostgreSQL, Storage
- **Claude API** — Voice analysis & content generation
- **Tiptap** — Rich text editor
- **Resend** — Weekly content digest emails
- **Stripe** — Subscription billing
- **Vercel** — Deployment

## Getting Started

```bash
npm install
cp .env.example .env.local
# Fill in your API keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with features & pricing |
| `/onboarding` | Voice DNA setup (2-step interview) |
| `/dashboard` | Weekly drafts, stats, generate more |
| `/editor/[postId]` | Tiptap editor with voice score & scheduling |
| `/voice` | Voice profile visualization |
| `/analytics` | Post performance & AI insights |

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/generate-drafts` | Generate 5 posts from voice profile |
| POST | `/api/voice-score` | Score draft against voice profile |
| POST | `/api/publish` | Publish/schedule to LinkedIn/Twitter |
| GET | `/api/analytics` | Fetch performance data |
| POST | `/api/voice-profile` | Create voice DNA from interview |
| POST | `/api/regenerate` | Regenerate post with tone adjustment |
| POST | `/api/sample-posts` | Generate sample posts from voice |

## Design System — Midnight Ink

- **Primary:** `#0D0D0D` (Jet Black)
- **Accent:** `#F5E642` (Electric Lemon) — CTAs, active states, key numbers only
- **Surface:** `#1A1A1A`
- **Fonts:** Playfair Display (headings), JetBrains Mono (body/UI)
- **Style:** Flat, editorial, no shadows, max 4px border radius

## Supabase Setup

Run `supabase/schema.sql` in your Supabase SQL editor to create tables and RLS policies.

## Deployment

Deploy to Vercel:

```bash
vercel
```

Set all environment variables from `.env.example` in your Vercel project settings.

## Demo Mode

Without API keys configured, the app runs in demo mode with mock data and simulated AI responses.
