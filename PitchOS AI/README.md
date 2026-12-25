# PitchOS AI

The complete operating system for fundraising founders.

## Tech Stack

- **Next.js 14** (App Router)
- **Supabase-ready** auth (local dev store included)
- **Claude API** — narrative, emails, investor analysis
- **Perplexity Sonar** — real-time investor research
- **Crunchbase API** — investor data
- **Google Slides API** — deck export
- **Resend** — email verification & outreach
- **Stripe** — billing

## Getting Started

```bash
cd "PitchOS AI"
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Features

- **Landing page** — Obsidian & Signal theme with animations
- **Auth** — Signup, login, email verification, forgot/reset password
- **Company Intake** — 15-question wizard
- **Narrative Builder** — AI-generated investor story with regenerate & VC critique
- **Investor Matching** — 50 thesis-aligned investors with match scores
- **Outreach Hub** — Kanban CRM with personalized cold emails
- **Pitch Deck** — 12-slide outline with Google Slides export
- **Q&A Prep** — VC questions with flashcard practice mode
- **Billing** — Stripe subscriptions (Founder $79, Accelerator $499, VC Partner $299)
- **API Keys** — Dashboard settings for all external APIs

## Demo Mode

Click **Try Demo Account** on login to explore with pre-populated data.

Without API keys, the app uses mock data. Add keys in **Settings → API Keys** for live AI.

## Environment Variables

See `.env.example` for all required keys.

## Color Palette

| Token | Value |
|-------|-------|
| Obsidian | `#080808` |
| Surface | `#111111` |
| Signal Violet | `#7C3AED` |
| Text | `#FFFFFF` |
| Muted | `#666666` |
