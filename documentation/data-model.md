# Data model

Three tables. SQL lives in `supabase/migrations/0001_init.sql`; the file-store
repo mirrors the same records as JSON under `.data/`.

## `templates`

| Column   | Type   | Notes                                             |
| -------- | ------ | ------------------------------------------------- |
| `id`     | text PK| e.g. `finance-v1`                                 |
| `name`   | text   |                                                   |
| `sector` | text   | `finance` (future: `health`, `business`)          |
| `config` | jsonb  | The full validated template (pillars, questions, zones, copy). |

## `assessments`

| Column               | Type        | Notes                                                     |
| -------------------- | ----------- | --------------------------------------------------------- |
| `id`                 | uuid PK     | `gen_random_uuid()` (file store uses a nanoid).           |
| `template_id`        | text FK     | → `templates.id`                                          |
| `answers`            | jsonb       | `{ questionId: optionId }`                                |
| `pillar_scores`      | jsonb       | `{ pillarId: 0..20 }` — computed server-side              |
| `total_score`        | int         | 0..100                                                    |
| `zone`               | text        | zone id (`risk` \| `building` \| `strong`)                |
| `referred_by`        | text, null  | referral **code** that sent this user (or null)           |
| `consent_at`         | timestamptz | when explicit consent was given (Uganda DPA 2019)         |
| `created_at`         | timestamptz | default `now()`                                           |
| `outcome`            | text        | **lead category**: `pending` \| `lead` \| `declined` (default `pending`, CHECKed) |
| `full_name`          | text, null  | contact name — **leads only**                             |
| `phone`              | text, null  | contact phone — **leads only**                            |
| `email`              | text, null  | contact email — **leads only**                            |
| `contact_consent_at` | timestamptz, null | when the user consented to be contacted (distinct from `consent_at`) |

`outcome` is the **explicit** accepted-vs-refused flag, never inferred from
whether the contact columns are filled:

- `pending` — finished the quiz, hasn't answered the "improve?" step yet (the
  default a record is created with today).
- `lead` — asked to improve **and** left contact details (a marketing lead).
- `declined` — saw the score and chose not to continue.

The contact/outcome fields are OPTIONAL on create (`CreateAssessmentInput`), so
the write path stays flexible: create as `pending` and update after the decision,
or single-save with the outcome + contact together. Indexed on `outcome` for the
dashboard's per-category filter.

## `referrals`

| Column          | Type        | Notes                                            |
| --------------- | ----------- | ------------------------------------------------ |
| `id`            | uuid PK     |                                                  |
| `code`          | text unique | 7-char base-56 short code                        |
| `assessment_id` | uuid FK     | → `assessments.id` (the owner/earner)            |
| `click_count`   | int         | incremented when `/s/<code>` is opened           |
| `created_at`    | timestamptz | default `now()`                                  |

Indexes: `assessments(referred_by)`, `referrals(assessment_id)`.

## Attribution flow

```
completed assessment  ──mint──▶  referral(code, assessment_id)
        │
        │ user shares  https://…/s/<code>
        ▼
/s/<code>  ──▶  click_count++  +  Set-Cookie wc_ref=<code>  ──▶  redirect /assess
        │
        ▼
next completed assessment  ──▶  referred_by = <code>   (read from wc_ref cookie, server-side)
```

Reports are addressed by their own id/token; there are no auth accounts in the MVP.

## Row Level Security

RLS is **enabled** on all three tables. All application reads/writes go through the
server-side **service-role** client (`supabaseRepo`), which bypasses RLS by design.
We add **no** permissive policy for `assessments`/`referrals`, so the public anon
key cannot read or write them directly. `templates` gets a read-only anon policy
(it is non-sensitive public config).

This is the honest MVP posture: the trust boundary is "only the server touches the
data." When real auth accounts land, replace the service-role access with
per-user/owner policies (e.g. an `owner_id` column + `auth.uid()` checks) and drop
the reliance on service-role bypass.
