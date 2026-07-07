# WealthConnect

A self-serve **Financial Health Scoring** PWA. Answer 5 chat-style questions, get
a 0–100 score across 5 pillars, see an animated report (radar + zone + a 3-step
12-month plan), and share a rich "Report Card" image via a tokenized referral
link that auto-attributes new assessments back to you.

- **Mobile-first, low-bandwidth, installable PWA** (built for Kampala, Android-heavy).
- **Config-driven scoring engine** — the whole assessment is a JSON template, so
  the same engine can later power health/business sectors by swapping the template.
- **Runs end-to-end with zero external keys.** No Anthropic key → the AI plan
  falls back to a deterministic plan. No Supabase → a local file store is used.

---

## 1. Prerequisites

- **Node.js 18.18+** (developed on Node 24).
- npm 9+.
- That's it for the default path — no Docker, no database, no API keys.

## 2. Run it (zero-config, ~1 minute)

```bash
cd wealthconnect
npm install
npm run dev
```

Open **http://localhost:3000**. That's the whole setup. Data persists to JSON
files under `.data/` (gitignored), so your reports survive a restart.

> Optional: `cp .env.example .env.local` if you want to set an Anthropic key or
> point at Supabase. Everything works with it left blank.

## 3. Run the tests

```bash
npm test          # vitest run: scoring, template validation, referral attribution
```

---

## 4. Optional: turn on the AI improvement plan

The improvement plan works without any key (deterministic fallback). To get the
LLM-written narrative instead:

1. `cp .env.example .env.local`
2. Set `ANTHROPIC_API_KEY=...` (and optionally `ANTHROPIC_MODEL`, default
   `claude-sonnet-4-6`).
3. Restart `npm run dev`.

The key is used **only** server-side in `/api/plan` and never reaches the
browser. `POST /api/plan` returns `"source":"ai"` when the key is set and the
call succeeds, `"source":"template"` otherwise — the app never breaks either way.

---

## 5. Optional: use Supabase instead of the file store

The app talks to storage only through a repository interface
(`src/lib/repo`), so switching is just env vars. Choose **local** or **hosted**.

### 5a. Local Supabase (Docker)

Requires Docker running.

```bash
npx supabase start            # pulls images on first run (a few GB), prints keys
```

Copy the printed `API URL`, `anon key`, and `service_role key` into `.env.local`:

```
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_ANON_KEY=<anon key>
SUPABASE_SERVICE_ROLE_KEY=<service_role key>
```

Apply the schema + seed (SQL editor at the Studio URL, or psql):

```bash
# via psql against the local db (connection string from `npx supabase status`)
psql "$DB_URL" -f supabase/migrations/0001_init.sql
psql "$DB_URL" -f supabase/seed.sql
```

Restart `npm run dev`. The app now persists to Postgres with RLS enabled.

### 5b. Hosted Supabase (no Docker)

1. Create a free project at supabase.com.
2. In the SQL editor, run `supabase/migrations/0001_init.sql`, then
   `supabase/seed.sql`.
3. Put the project URL + anon key + service_role key (Settings → API) into
   `.env.local` as above and restart.

---

## 6. Manual test checklist

With just `npm run dev` (no keys), verify:

1. **Landing → quiz.** Open `/`, tap **Check your score**. The consent gate
   appears first.
2. **Consent.** The **Start** button is disabled until you tick the opt-in;
   there's a link to `/privacy`.
3. **Persistent transcript.** Answer the 5 questions. Confirm each system
   question shows a brief typing indicator, every question and every answer
   **stays on screen** and accumulates top-to-bottom, and a one-line reaction
   bubble appears after each answer before the next question. The view
   auto-scrolls to the newest message.
4. **Report.** After the last answer you land on `/report/<id>` with an animated
   count-up to your score, a colour matching your zone, a radar of the 5 pillars
   that draws itself in, the zone message, and a 3-step plan.
5. **AI fallback.** With no `ANTHROPIC_API_KEY`, the plan still renders (tagged
   "Your plan"). Set a key and reload a report to see it tagged "Personalised".
6. **Share card image.** Open `/og/<id>` directly — a 1200×630 PNG renders. View
   the report page source and confirm `og:image` / `twitter:image` point at it,
   so a shared report URL previews richly.
7. **Referral attribution.** On the report, **Copy link** (or read the referral
   from `.data/referrals.json`) → the link is `/s/<code>`. Open it in a fresh
   private window → it redirects to `/assess`. Complete a second assessment.
   Inspect `.data/assessments.json`: the new record's `referredBy` equals
   `<code>`, and the referral's `clickCount` incremented.
8. **PWA.** In Chrome, DevTools → Application shows the manifest + a registered
   service worker, and the install icon appears in the address bar.
9. **No blue-and-white** anywhere; dark cosmic-glass theme throughout.

### One-shot API smoke test (optional)

```bash
# create an assessment
curl -s -X POST localhost:3000/api/assess -H 'Content-Type: application/json' \
  -d '{"templateId":"finance-v1","answers":{"q_savings":"s3","q_debt":"d3","q_protection":"p3","q_planning":"pl3","q_income":"i3"},"consentAt":"2026-01-01T00:00:00Z"}'
# -> {"id":"...","referralCode":"..."}   (score would be 100 / Strong)
```

---

## 7. Project layout

```
wealthconnect/
├── documentation/     ← you are here
├── src/
│   ├── app/           ← routes: /, /assess, /s/[code], /report/[id], /og/[id], /api/*
│   ├── modules/       ← assessment, scoring, referral, report, templates
│   ├── components/    ← chat bubbles, radar, score card, share bar, ...
│   └── lib/           ← repository interface + file/Supabase impls, share utils
├── supabase/          ← migrations + seed.sql
├── public/            ← manifest, service worker, icons
├── tests/             ← vitest: scoring, template, referral
└── .env.example
```

See `architecture.md` for how the pieces fit, `data-model.md` for the schema, and
`scoring-templates.md` to author a new sector template.

## 8. Scripts

| Command             | What it does                                  |
| ------------------- | --------------------------------------------- |
| `npm run dev`       | Start the app (http://localhost:3000)         |
| `npm run build`     | Production build                              |
| `npm start`         | Serve the production build                    |
| `npm test`          | Run the vitest suite                          |
| `npm run gen:icons` | Regenerate PWA PNG icons from the SVG mark    |
