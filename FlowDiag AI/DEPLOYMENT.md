# FlowDiag AI — Production Deployment

Run `supabase/migrations/001_initial_schema.sql` in your Supabase project.

Required env: `NEXT_PUBLIC_SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_APP_URL`, Stripe keys, `ANTHROPIC_API_KEY`, `DEMO_USER_EMAIL`, `DEMO_USER_PASSWORD`.

Redirect URL: `{APP_URL}/auth/callback`

Webhook: `/api/billing/webhook`

Persisted: user profiles, projects (transcript + spec JSON), subscriptions.
