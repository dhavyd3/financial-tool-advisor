# Architecture

WealthConnect is a **modular monolith**: one Next.js (App Router) app with clear
internal module boundaries. Not microservices.

## Principles

1. **Scoring is deterministic and fully in code.** The LLM is used _only_ to
   narrate the improvement plan — never for scoring or mid-quiz logic. The server
   recomputes the score from raw answers and never trusts a client-sent score.
2. **Config-driven.** A "template" is JSON (pillars, questions, options+points,
   reactions, zones, copy). The engine reads the template; swapping the template
   changes the whole assessment. Nothing about "finance" is hardcoded in the engine.
3. **Storage is swappable.** All persistence goes through a repository interface.
   The default is a zero-config file store; Supabase activates via env vars.

## Module map (`src/modules`)

| Module        | Responsibility                                                        |
| ------------- | --------------------------------------------------------------------- |
| `templates`   | Zod schema + invariants, the default finance template, the loader.    |
| `scoring`     | Pure, deterministic scoring, zone resolution, reaction picker, gaps.  |
| `assessment`  | Chat message builders + sequencing helpers for the persistent transcript. |
| `referral`    | Short-code generation, cookie name/lifetime, attribution helpers.     |
| `report`      | Radar data mapping, zone lookup, deterministic plan + AI prompt/parse, plan client. |

## Data-access layer (`src/lib/repo`)

```
types.ts        Repository interface + record types  (the seam)
fileRepo.ts     JSON files under .data/  (default, zero-config)
supabaseRepo.ts Postgres via service-role client  (opt-in)
index.ts        getRepo() factory — Supabase iff env vars set, else file; server-only
```

`index.ts` imports `server-only` so a leak into a client bundle fails the build —
the Supabase service-role key must never reach the browser.

## Routes (`src/app`)

| Route            | Type              | Notes                                                    |
| ---------------- | ----------------- | -------------------------------------------------------- |
| `/`              | server            | Landing.                                                 |
| `/assess`        | server → client   | Loads template server-side, renders the client chat flow.|
| `/s/[code]`      | route handler     | Increments click, sets `wc_ref` cookie, redirects to `/assess`. |
| `/report/[id]`   | server            | Loads score/zone/pillars; renders reveal + radar + plan + share; sets OG meta. |
| `/og/[id]`       | route handler     | `ImageResponse` share card (see below).                  |
| `/privacy`       | server            | Uganda DPA 2019 notice.                                  |
| `/api/assess`    | route handler     | Consent check, authoritative scoring, create assessment, mint referral. |
| `/api/plan`      | route handler     | Anthropic call + deterministic fallback.                 |

## The quiz UX

`AssessmentClient` owns timing and a **persistent, scrollable transcript**: every
system question and user answer is appended and never removed, accumulating
top-to-bottom like a WhatsApp thread. A typing indicator precedes each system
message; a config-driven one-line reaction bubble follows each answer. On the
final answer it POSTs to `/api/assess` and routes to the report. All copy (intro,
questions, options, reactions, zones) comes from the template.

## Share image — why Node runtime, not edge

The brief suggests an edge-runtime OG route. We deliberately run `/og/[id]` on the
**Node.js runtime** so the image generator can read the same swappable repository
layer the rest of the app uses:

- The default **file repo needs Node `fs`**, which the edge runtime can't provide.
- The Supabase repo works on either runtime.

Running on Node keeps a single, consistent data path for both storage backends and
avoids an extra internal fetch hop. We still use `next/og`'s `ImageResponse`
(@vercel/og), so the output and DX are identical — only the runtime differs. If you
later move to Supabase-only and want edge, switch the export to
`export const runtime = "edge"` and the Supabase repo will still work.

## AI plan flow (`/api/plan`)

1. Load the assessment + template, compute the ranked pillar gaps.
2. If `ANTHROPIC_API_KEY` is set: one `messages.create` call
   (`ANTHROPIC_MODEL`, default `claude-sonnet-4-6`, `max_tokens: 1000`) asks for a
   JSON array of 3 steps. The response is parsed defensively.
3. If the key is absent, or the call fails, or the JSON is unparseable → return the
   deterministic template plan. The endpoint never errors on the AI path.

## Out of MVP scope (clean seams left)

Advisor console/dashboard, lead scoring, re-assessment reminders, WhatsApp Business
Cloud API, payments/rewards. The module boundaries (repository interface, template
config, referral module) are where these slot in later without touching the engine.
