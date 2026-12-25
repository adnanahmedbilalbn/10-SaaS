# Ghost Writer — Project Audit Report

**Date:** June 23, 2026  
**Port:** 3003  
**Stack:** Next.js 14 · TipTap editor · Anthropic Claude · In-memory local DB · Stripe (optional)

---

## Executive Summary

Ghost Writer is an **AI ghostwriting SaaS** — voice DNA onboarding, draft generation, editor with voice scoring, scheduling, analytics, and billing.

| Priority | Status | Notes |
|----------|--------|-------|
| **P1 — Core SaaS flows** | ✅ Working | Onboarding, dashboard, editor, voice profile |
| **P2 — AI features** | ✅ Working | Drafts, regenerate, voice score, samples — Claude + mocks |
| **P3 — Billing** | ✅ Working | Local subscribe + session refresh; Stripe when configured |
| **P4 — Other features** | ⚠ Partial | Publish/analytics APIs still lightweight stubs |

**Build:** `npx next build` passes  
**Dev:** `npx next dev -p 3003`

---

## Bugs Fixed

| Issue | Fix |
|-------|-----|
| Middleware only checked cookie presence | `verifySessionToken()` validation |
| AI routes unauthenticated | `requireAuthUser()` on generate/regenerate/voice-score/sample-posts |
| Drafts used MOCK_USER, never persisted | Uses session user's voice profile + `appendLocalPosts()` |
| Editor loaded wrong post from mocks | Fetches `/api/posts/[postId]` |
| Billing didn't refresh session | `setSessionCookie()` after local subscribe |
| Claude threw on parse errors | Fallback to mock helpers |

---

## Known Limitations

1. In-memory DB — data lost on server restart
2. `publish` and `analytics` routes lack full auth integration
3. Supabase scaffold unused
4. User integration API keys saved but not passed to Claude (env key only)

---

## Verdict

**Ghost Writer is demo-ready** for the core voice → draft → edit loop.

---

*Report generated during automated audit — Project 4 of 10*
