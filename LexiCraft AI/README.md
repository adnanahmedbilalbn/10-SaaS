# LexiCraft AI

Legal document automation for solo attorneys, small law firms, and businesses.

## Features

- **40+ document templates** — NDAs, employment contracts, leases, SAFE notes, and more
- **AI-powered drafting** — Claude generates jurisdiction-specific documents from plain-English interviews
- **Three-panel editor** — Outline, inline editing, and AI assist panel
- **Case law integration** — Courtlistener API cross-references clauses against 5.5M opinions
- **DocuSign e-signatures** — Send documents for signature and track status
- **Document vault** — Secure storage with filter, duplicate, and download
- **Clause library** — 200+ pre-drafted clauses with plain-English explanations
- **Full auth** — Signup, login, email verification, forgot/reset password
- **Stripe billing** — Solo ($29), Professional ($79), Firm ($299) plans
- **API key dashboard** — Per-user configuration for Anthropic, DocuSign, Courtlistener, Resend, Stripe

## Tech Stack

Next.js 14 · Supabase-ready · Claude API · pdf-lib · DocuSign · Courtlistener · Stripe · Resend

## Getting Started

```bash
cd "LexiCraft AI"
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Demo Mode

Click **Try demo dashboard** on the login page — no signup required. Demo includes sample documents in the vault.

### Email Verification (Dev)

Without `RESEND_API_KEY`, verification and reset links are printed to the terminal console.

## Color Palette — Parchment & Iron

| Token | Hex |
|-------|-----|
| Iron Black | `#1C1C1C` |
| Surface | `#252525` |
| Aged Gold | `#C9A84C` |
| Parchment | `#F0E6D3` |
| Muted | `#8A7A60` |
| Border | `#383838` |

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with animations |
| `/signup` `/login` | Authentication |
| `/dashboard` | Overview and quick actions |
| `/new` | Document type selection |
| `/create/[type]` | Interview flow |
| `/document/[id]` | Three-panel editor |
| `/vault` | Document management |
| `/sign/[id]` | DocuSign workflow |
| `/clauses` | Clause library |
| `/settings/integrations` | API keys |
| `/settings/billing` | Subscription management |

## Legal Disclaimer

LexiCraft AI generates documents using AI and does not provide legal advice. All documents should be reviewed by a licensed attorney before execution.
