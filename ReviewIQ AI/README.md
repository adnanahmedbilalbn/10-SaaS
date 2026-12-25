# ReviewIQ AI

Turn app store and review site data into actionable product roadmaps.

## Features

- **Multi-source review sync** — App Store, Google Play, G2, Capterra, Trustpilot, Amazon
- **AI semantic clustering** — Claude-powered topic grouping and sentiment analysis
- **Temporal trend analysis** — Version-correlated feedback spikes (unique edge)
- **Response Center** — AI-generated empathetic review replies
- **Roadmap Export** — Auto-generated product briefs from review clusters
- **Full auth** — Signup, login, email verification, forgot/reset password
- **Stripe billing** — Solo ($49), Team ($149), Scale ($399) plans

## Quick Start

```bash
cd "ReviewIQ AI"
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Account

Click **Try Demo Account** on the login page to explore with pre-loaded mock review data (1,247 reviews, 6 topic clusters).

## Email Verification (Dev Mode)

Without `RESEND_API_KEY`, verification and reset links are logged to the server console.

## Tech Stack

- Next.js 14 (App Router)
- TypeScript + Tailwind CSS
- Recharts (trend charts)
- Claude API (semantic analysis)
- Stripe (billing)
- Resend (email)

## Color Palette — Deep Ocean & Coral

| Token | Hex | Usage |
|-------|-----|-------|
| Abyss Navy | `#050F1A` | Background |
| Surface | `#0A1929` | Cards |
| Reef Coral | `#FF6B6B` | Accent |
| Teal | `#4ECDC4` | Positive sentiment |

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with animations |
| `/signup`, `/login` | Auth |
| `/dashboard` | Metrics, trend chart, topic cloud |
| `/connect` | Source integrations |
| `/reviews` | Filterable review feed |
| `/topics` | Semantic cluster analysis |
| `/responses` | AI response queue |
| `/roadmap` | AI-generated product brief |
| `/settings/integrations` | API key management |
| `/settings/billing` | Stripe subscription |
