# SupplyMind AI — Production Deployment

## 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com)
2. Run the SQL migration: `supabase/migrations/001_initial_schema.sql` (SQL Editor or `supabase db push`)
3. In **Authentication → URL Configuration**, set:
   - Site URL: your production URL (e.g. `https://app.supplymind.ai`)
   - Redirect URLs: `https://app.supplymind.ai/auth/callback`, `http://localhost:3000/auth/callback`
4. Copy **Project URL**, **anon key**, and **service role key** into `.env`

## 2. Environment variables

Copy `.env.example` → `.env.local` and fill in:

| Variable | Required | Purpose |
|----------|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Database + auth |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Client auth |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side DB (never expose to client) |
| `NEXT_PUBLIC_APP_URL` | Yes | Email links, Stripe redirects |
| `CRON_SECRET` | Yes (prod) | Vercel Cron auth for `/api/cron/monitor` |
| `STRIPE_SECRET_KEY` | Yes | Billing |
| `STRIPE_WEBHOOK_SECRET` | Yes | Webhook verification |
| `STRIPE_STARTER_PRICE_ID` / `STRIPE_GROWTH_PRICE_ID` | Yes | Subscription prices |
| `ANTHROPIC_API_KEY` | Recommended | AI risk analysis |
| `PERPLEXITY_API_KEY` | Recommended | Alternative supplier search |
| `NEWSAPI_KEY` | Recommended | News monitoring cron |
| `DEMO_USER_EMAIL` / `DEMO_USER_PASSWORD` | Optional | Demo login account |

## 3. Stripe webhook

Point Stripe webhook to: `https://your-domain.com/api/billing/webhook`

Events to enable:
- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`

## 4. Vercel Cron

`vercel.json` schedules `/api/cron/monitor` every 6 hours. Set `CRON_SECRET` in Vercel env vars — Vercel sends it as `Authorization: Bearer <CRON_SECRET>`.

## 5. Deploy

```bash
npm run build
npm start
# or deploy to Vercel with env vars configured
```

## Architecture

- **Auth:** Supabase Auth (email/password, verification, password reset)
- **Database:** Postgres via Supabase (`profiles`, `suppliers`, `risk_events`, `alert_configs`, `user_api_keys`)
- **Billing:** Stripe Checkout + webhooks → `profiles` subscription fields
- **Cron:** Bearer-token protected monitor iterates all active users from DB
- **Fallback:** Without Supabase env vars, app falls back to in-memory local DB + `sm_session` cookie (dev only)

## Post-deploy checklist

- [ ] Run migration SQL
- [ ] Test signup → email verify → dashboard
- [ ] Test demo login
- [ ] Test Stripe checkout on Starter/Growth plan
- [ ] Confirm webhook updates subscription tier
- [ ] Confirm cron runs with `CRON_SECRET`
- [ ] Set strong `DEMO_USER_PASSWORD` or disable demo in production
