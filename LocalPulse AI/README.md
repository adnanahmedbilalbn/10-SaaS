# LocalPulse AI

Local business intelligence and marketing platform for small businesses.

## Tech Stack

- **Next.js 14** (App Router)
- **Supabase** (PostgreSQL, auth)
- **Claude API** (content generation, review responses, insights)
- **Google My Business API** (reviews, profile, posts, insights)
- **Yelp Fusion API** (reviews + competitor data)
- **Meta Business API** (Facebook/Instagram posting)
- **SerpAPI** (local SEO ranking)
- **OpenWeatherMap API** (weather campaign triggers)
- **Twilio** (SMS campaigns)
- **Stripe** (billing)
- **Resend** (weekly report emails)

## Getting Started

```bash
cd "LocalPulse AI"
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with neighborhood map, live review demo, pricing |
| `/setup` | 4-step business onboarding wizard |
| `/dashboard` | Daily briefing — weather, priorities, week metrics |
| `/reviews` | Unified Google + Yelp review feed with AI responses |
| `/content` | Content calendar with Claude-generated posts |
| `/intelligence` | Local SEO, competitor monitor, neighborhood data |
| `/campaigns` | Weather triggers, SMS campaigns, weekly email |

## Demo Mode

The app runs in demo mode with mock data for **Bella's Bistro** (Italian restaurant in Portland). No API keys required to explore the UI.

## Theme

**Dusk & Amber** — warm brown backgrounds (#1A1200), amber accents (#FFA500), Lora headings, Open Sans body. Mobile-first design.
