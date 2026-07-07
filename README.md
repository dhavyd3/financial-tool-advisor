# WealthConnect — Financial Tool Advisor

A self-serve **Financial Health Scoring** PWA for the insurance/marketing sector
(built mobile-first and low-bandwidth for Kampala, Uganda). Answer 5 chat-style
questions, get a **0–100 score across 5 pillars**, see an animated report (radar +
zone + a 3-step / 12-month improvement plan), and share a rich "Report Card" image
via a **tokenized referral link** that auto-attributes new assessments back to you.

> Runs end-to-end on your machine with **zero external keys or services**.

## Highlights

- **Config-driven scoring engine** — the whole assessment is a JSON template, so
  the same deterministic engine can later power other sectors (health, business)
  by swapping the template. Scoring is 100% in code; the LLM is used *only* to
  narrate the improvement plan.
- **Persistent chat quiz** — a real, scrollable transcript (nothing disappears
  between questions), with typing indicators and config-driven micro-reactions.
- **Animated report** — count-up score reveal, self-drawing radar (Recharts),
  zone messaging, and a 3-step plan (AI-written when a key is set, deterministic
  otherwise).
- **Tokenized referrals** — every completed assessment mints a unique short link;
  any assessment started from it is auto-attributed to the referrer.
- **Dynamic share image** — a `next/og` "Report Card" that previews richly in
  WhatsApp/social.
- **Consent-first** — explicit opt-in before any data is stored (Uganda Data
  Protection & Privacy Act, 2019).
- **Installable PWA** — manifest, service worker, maskable icons.
- **Swappable storage** — a zero-config local file store by default; Supabase
  (Postgres + RLS) behind the same repository interface via env vars.

## Tech

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Recharts ·
`next/og` · Supabase (optional) · Anthropic API (optional) · Vitest.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

That's it — no keys, no Docker required. Data persists to JSON under `.data/`.

```bash
npm test             # scoring, template validation, referral attribution
```

### Optional upgrades

- **AI plan:** copy `.env.example` → `.env.local`, set `ANTHROPIC_API_KEY`
  (model defaults to `claude-sonnet-4-6`). The key stays server-side.
- **Supabase persistence:** set `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
  `SUPABASE_SERVICE_ROLE_KEY`, then run `supabase/migrations/0001_init.sql` and
  `supabase/seed.sql`.

Full setup, a manual test checklist, architecture, data model, template authoring,
and privacy/compliance notes live in [`documentation/`](./documentation).

## Project layout

```
src/app        routes: /, /assess, /s/[code], /report/[id], /og/[id], /api/*
src/modules    assessment · scoring · referral · report · templates
src/components  chat UI, radar, score card, share bar
src/lib/repo   repository interface + file/Supabase implementations
supabase       migrations + seed
tests          vitest suite
```

## License

MIT © the WealthConnect authors.
