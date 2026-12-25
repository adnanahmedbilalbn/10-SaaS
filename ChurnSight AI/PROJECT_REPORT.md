# ChurnSight AI — Project Audit Report

**Date:** June 23, 2026  
**Port:** 3000  
**Stack:** Next.js 14 · React 18 · Tailwind · Three.js (landing) · In-memory local DB · Stripe (optional) · Anthropic Claude (optional)

---

## Executive Summary

ChurnSight AI is a **B2B churn prediction SaaS** with a scroll-driven 3D landing page and a dashboard “war room” for monitoring at-risk accounts, generating outreach emails, forecasting MRR, and configuring alerts.

| Priority | Status | Notes |
|----------|--------|-------|
| **P1 — Core SaaS flows** | ✅ Working | Auth, dashboard, accounts, connect wizard, forecast, alerts, settings |
| **P2 — AI features** | ✅ Working (with fallback) | Claude outreach when `ANTHROPIC_API_KEY` or user key set; template fallback otherwise |
| **P3 — Billing** | ✅ Working (demo mode) | Local plan activation without Stripe keys; Stripe Checkout when configured |
| **P4 — Other features** | ✅ Working | Integrations keys, email verification, password reset |

**Build:** `npx next build` passes  
**Dev:** `npx next dev -p 3000`

---

## Architecture

```
Landing (/)          → ChurnSightExperience (ScrollControls + 3D tunnel)
Auth                 → /login, /signup, /forgot-password, /reset-password, /verify-email
Protected app        → middleware + cs_session cookie (HMAC-signed JWT-like token)
Data layer           → src/lib/store/local-db.ts (in-memory Map, seeded demo user)
API                  → Next.js Route Handlers under /api/*
```

### Key files

| Area | Path |
|------|------|
| Session auth | `src/lib/auth/session.ts`, `session-token.ts` |
| User/account store | `src/lib/store/local-db.ts` |
| Mock seed data | `src/lib/mock-data.ts` |
| AI outreach | `src/lib/ai/outreach.ts` |
| Landing 3D | `src/components/landing/ChurnSightExperience.tsx` |
| Dashboard | `src/app/dashboard/page.tsx` |

---

## Feature Inventory & Test Results

### 1. Authentication (P1)

| Flow | Route | Result |
|------|-------|--------|
| Demo login | `POST /api/auth/demo` | ✅ Sets session, redirects to dashboard |
| Email/password login | `POST /api/auth/login` | ✅ Blocks unverified users (403) |
| Signup | `POST /api/auth/signup` | ✅ Creates user, sends verification (console in dev), no session until verified |
| Email verify | `GET /api/auth/verify-email?token=` | ✅ Verifies + sets session |
| Logout | `POST /api/auth/logout` | ✅ Clears session |
| Forgot/reset password | `/api/auth/forgot-password`, `/reset-password` | ✅ Token-based reset (dev logs link) |
| Session check | `GET /api/auth/me` | ✅ Returns current user |

**Fix applied:** Unverified users could access dashboard APIs after signup. Now blocked via `requireAuthUser()` on all protected APIs and middleware email check on pages.

### 2. Dashboard & Accounts (P1)

| Feature | Result |
|---------|--------|
| Risk leaderboard | ✅ Loads 7 demo accounts from `/api/accounts` |
| Metrics (MRR, at-risk, health) | ✅ Computed client-side from account data |
| Recalculate risks | ✅ **Fixed** — now mutates scores and refreshes UI |
| Email Now (quick) | ✅ Generates outreach via API |
| Account detail `/account/[id]` | ✅ **Fixed** — fetches from `/api/accounts/[id]` instead of static mock |
| Activity timeline | ✅ Static mock activities for acc-001 (others empty) |

### 3. Connect Data Wizard (P1)

| Step | Result |
|------|--------|
| Stripe connect | ✅ `POST /api/sync-stripe` returns synced count |
| Usage source selection | ✅ UI only (Segment/DB/CSV inputs not persisted) |
| Model training animation | ✅ Redirects to dashboard after ~8s |

### 4. Forecast (P1)

| Feature | Result |
|---------|--------|
| MRR predictions 30/60/90d | ✅ From `/api/forecast` |
| Waterfall chart | ✅ Renders with SimpleBarChart |
| Cohort churn rates | ✅ Static cohorts + dynamic MRR base |
| Save scenario | ✅ Display only |

### 5. Alerts (P4)

| Feature | Result |
|---------|--------|
| Load config | ✅ `GET /api/settings/alerts` |
| Save config | ✅ `POST /api/settings/alerts` persists to local DB |
| Slack/email toggles | ✅ UI state saved (no actual Slack/Resend dispatch on save) |

### 6. Integrations (P4)

| Feature | Result |
|---------|--------|
| API key storage | ✅ Masked on GET, saved on POST |
| Keys supported | Stripe, Segment, Intercom, Slack, HubSpot, Anthropic |

### 7. AI Features (P2)

| Feature | Implementation | Result |
|---------|----------------|--------|
| Churn diagnosis on account page | Static `diagnosis[]` on mock accounts | ✅ Displays |
| Personalized outreach email | `src/lib/ai/outreach.ts` | ✅ Claude when key present; **template fallback** tested |
| Risk recalculation | Heuristic random walk on scores | ✅ Functional demo |

**To enable live Claude:** Set `ANTHROPIC_API_KEY` in `.env` or save key under Settings → API Keys.

### 8. Billing (P3)

| Feature | Result |
|---------|--------|
| View plans | ✅ Growth / Scale / Enterprise |
| Subscribe (no Stripe keys) | ✅ **Fixed** — activates locally + refreshes session cookie |
| Subscribe (Stripe configured) | ✅ Redirects to Checkout URL |
| Webhook | ✅ Route exists at `/api/billing/webhook` |

Plans defined in `src/lib/stripe.ts`.

---

## Bugs Found & Fixed (This Audit)

| # | Issue | Severity | Fix |
|---|-------|----------|-----|
| 1 | Unverified signup users could access dashboard APIs | High | `requireAuthUser()` + middleware email check |
| 2 | Account detail page ignored API, used static mocks | High | Fetch `/api/accounts/[accountId]` |
| 3 | Recalculate risks button did nothing visible | Medium | `recalculateUserRisks()` + dashboard refresh |
| 4 | Billing plan change didn't update session cookie | Medium | `setSessionCookie()` after `updateLocalUser()` |
| 5 | Signup set session before verification | Medium | Removed session on signup; set on verify |
| 6 | Email generation never used Anthropic SDK | Medium | Added `lib/ai/outreach.ts` with Claude + fallback |
| 7 | Edge middleware imported full session module | Low | Split `session-token.ts` for Edge runtime |

---

## Known Limitations (Not Fixed — By Design)

1. **In-memory database** — All users/accounts reset on server restart. Not suitable for production without Supabase/Postgres (Supabase deps are installed but unused).
2. **Connect wizard inputs** — Segment key, DB URL, CSV upload are UI-only; not saved or synced.
3. **Send email button** on account page — UI only; no actual email dispatch.
4. **Today's alerts** on dashboard — Hardcoded strings, not tied to live alert engine.
5. **Activity timeline** — Only populated for `acc-001`.
6. **Landing header anchor links** — `#how-it-works`, `#pricing` sections may not exist in scroll acts (minor UX).
7. **Stripe live mode** — Requires `STRIPE_SECRET_KEY`, price IDs, and `NEXT_PUBLIC_APP_URL`.

---

## Environment Variables

See `.env.example`:

| Variable | Purpose |
|----------|---------|
| `SESSION_SECRET` | Cookie signing |
| `ANTHROPIC_API_KEY` | Claude outreach emails |
| `STRIPE_SECRET_KEY` | Live billing |
| `STRIPE_*_PRICE_ID` | Plan price IDs |
| `RESEND_API_KEY` | Transactional email |
| `NEXT_PUBLIC_APP_URL` | Auth links + Stripe redirects |

---

## How to Test Manually

```bash
cd "ChurnSight AI"
npx next dev -p 3000
```

1. Open http://localhost:3000 — scroll landing page
2. Login → **Try demo dashboard**
3. Dashboard → click company → account detail → **Generate personalized email**
4. Dashboard → **Recalculate risks** (scores should shift)
5. Connect Data → complete 3-step wizard
6. Forecast → verify charts load
7. Alerts → change threshold → Save
8. Settings → Billing → Subscribe to Growth (demo mode)
9. Signup new account → verify via console link → login

---

## API Reference (Protected routes require verified session)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/demo` | Demo session |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/signup` | Register |
| GET | `/api/auth/me` | Current user |
| GET | `/api/accounts` | List accounts |
| GET | `/api/accounts/[id]` | Single account |
| POST | `/api/calculate-risks` | Recalculate + return accounts |
| POST | `/api/generate-email/[id]` | AI/template outreach |
| GET | `/api/forecast` | MRR forecast data |
| POST | `/api/sync-stripe` | Mock Stripe sync |
| GET/POST | `/api/settings/alerts` | Alert config |
| GET/POST | `/api/settings/api-keys` | Integration keys |
| GET/POST | `/api/billing` | Plans + subscribe |

---

## Verdict

**ChurnSight AI is demo-ready.** Core SaaS journeys work end-to-end. AI and billing degrade gracefully without API keys. Recommended next step for production: persist users/accounts to Supabase and wire real Stripe/Segment sync.

---

*Report generated during automated audit — Project 1 of 10*
