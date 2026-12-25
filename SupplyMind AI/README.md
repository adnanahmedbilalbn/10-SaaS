# SupplyMind AI

Supply chain risk intelligence for companies that don't have a risk team.

## Tech Stack

- **Next.js 14** (App Router)
- **Supabase-ready** (in-memory store for demo; swap `local-db.ts` for production)
- **Claude API** — risk analysis and recommendations
- **Perplexity Sonar API** — real-time web intelligence
- **NewsAPI** — global news monitoring
- **Open-Meteo API** — free weather data
- **Stripe** — billing (Starter $149/mo, Growth $399/mo)
- **Resend** — email verification, password reset, daily briefings
- **Slack Webhooks** — real-time alerts

## Getting Started

```bash
cd "SupplyMind AI"
cp .env.example .env.local
npm install   # or link node_modules from sibling project
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Quick Demo

Click **Try Demo Account** on the login page — pre-loaded with 8 suppliers, risk events, and a morning briefing.

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with animations, pricing, parallax |
| `/signup` `/login` | Auth with email verification |
| `/forgot-password` `/reset-password` | Password recovery |
| `/dashboard` | Risk metrics, world map, live feed |
| `/suppliers` | Supplier table, add/import CSV |
| `/supplier/[id]` | Risk breakdown tabs, AI analysis, alternatives |
| `/briefing` | Daily auto-generated risk briefing |
| `/alerts` | Alert condition configuration |
| `/settings/billing` | Stripe subscription management |
| `/settings/integrations` | Per-user API key configuration |

## Environment Variables

See `.env.example` for all required keys.

In development without Resend, verification and reset links are printed to the server console.

## Monitoring Cron

`vercel.json` configures a cron job every 6 hours at `/api/cron/monitor`. Set `CRON_SECRET` for production.

## Color Palette — Cargo & Steel

- Navy `#0B1426` · Neon Green `#39FF14` · Surface `#111E35`
