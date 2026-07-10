-- WealthConnect one-shot Supabase setup: schema + seed.
-- Paste this whole file into the Supabase SQL Editor and Run.
-- (Equivalent to running migrations/0001_init.sql then seed.sql.)

-- ============================================================================
-- WealthConnect — initial schema (MVP)
-- ============================================================================
-- Apply via the Supabase SQL editor, `supabase db reset`, or psql. Then run
-- supabase/seed.sql to install the default finance template.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Config-driven scorecards. `config` holds the full validated template jsonb.
create table if not exists public.templates (
  id     text primary key,
  name   text not null,
  sector text not null,
  config jsonb not null
);

-- One completed assessment. Scores are computed server-side and stored here.
create table if not exists public.assessments (
  id            uuid primary key default gen_random_uuid(),
  template_id   text not null references public.templates (id),
  answers       jsonb not null default '{}'::jsonb,
  pillar_scores jsonb not null default '{}'::jsonb,
  total_score   int  not null,
  zone          text not null,
  referred_by   text,                       -- referral code that sent this user
  consent_at    timestamptz not null,       -- Uganda DPA 2019: explicit consent
  created_at    timestamptz not null default now(),
  -- Lead capture (added later). `outcome` is the explicit accepted/refused flag:
  --   pending  = finished quiz, hasn't chosen yet
  --   lead     = asked to improve + left contact details
  --   declined = saw the score and stopped
  outcome            text not null default 'pending'
                     check (outcome in ('pending', 'lead', 'declined')),
  full_name          text,                  -- contact details: leads only
  phone              text,
  email              text,
  contact_consent_at timestamptz            -- consent to be contacted (distinct from consent_at)
);

-- Bring pre-existing databases (created before the lead-capture columns) up to
-- date. No-ops on a fresh database created by the statement above.
alter table public.assessments
  add column if not exists outcome text not null default 'pending';
alter table public.assessments
  add column if not exists full_name text;
alter table public.assessments
  add column if not exists phone text;
alter table public.assessments
  add column if not exists email text;
alter table public.assessments
  add column if not exists contact_consent_at timestamptz;
-- Add the outcome check constraint only if it isn't already present.
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'assessments_outcome_check'
  ) then
    alter table public.assessments
      add constraint assessments_outcome_check
      check (outcome in ('pending', 'lead', 'declined'));
  end if;
end $$;

-- The unique short link each assessment owns.
create table if not exists public.referrals (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique,
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  click_count   int  not null default 0,
  created_at    timestamptz not null default now()
);

create index if not exists idx_assessments_referred_by
  on public.assessments (referred_by);
create index if not exists idx_assessments_outcome
  on public.assessments (outcome);
create index if not exists idx_referrals_assessment
  on public.referrals (assessment_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
-- In this MVP every read/write goes through the server-side SERVICE-ROLE client
-- (which bypasses RLS). We enable RLS and add NO permissive policy for
-- assessments/referrals, so the public anon key cannot touch them directly.
-- Templates are non-sensitive public config, so anon may read them.
-- See documentation/data-model.md.
alter table public.templates   enable row level security;
alter table public.assessments enable row level security;
alter table public.referrals   enable row level security;

drop policy if exists templates_read_anon on public.templates;
create policy templates_read_anon
  on public.templates
  for select
  using (true);


-- ============================================================================
-- WealthConnect — seed the default finance template
-- ============================================================================
-- Run AFTER supabase/migrations/0001_init.sql. Generated from
-- src/modules/templates/finance.ts (kept in sync). Re-run safely: it upserts.
-- ============================================================================

insert into public.templates (id, name, sector, config) values (
  'finance-v1',
  'Financial Health Check',
  'finance',
  '{
  "id": "finance-v1",
  "name": "Financial Health Check",
  "sector": "finance",
  "version": 1,
  "intro": {
    "title": "Let''s check your Financial Health",
    "subtitle": "5 quick questions. About 60 seconds. Free, private, no sign-up."
  },
  "pillars": [
    {
      "id": "savings",
      "name": "Savings",
      "description": "Your emergency buffer and habit of setting money aside.",
      "max": 20
    },
    {
      "id": "debt",
      "name": "Debt",
      "description": "How manageable your loans and borrowing are.",
      "max": 20
    },
    {
      "id": "protection",
      "name": "Protection",
      "description": "Insurance and cover that shields your family from shocks.",
      "max": 20
    },
    {
      "id": "planning",
      "name": "Planning",
      "description": "Clear goals and a plan to reach them.",
      "max": 20
    },
    {
      "id": "income",
      "name": "Income",
      "description": "How stable and how fast-growing your income is.",
      "max": 20
    }
  ],
  "questions": [
    {
      "id": "q_savings",
      "pillarId": "savings",
      "prompt": "If your income stopped today, how long could your savings cover your essentials?",
      "typingMs": 900,
      "options": [
        {
          "id": "s0",
          "label": "Less than a month",
          "points": 0
        },
        {
          "id": "s1",
          "label": "1–3 months",
          "points": 8
        },
        {
          "id": "s2",
          "label": "3–6 months",
          "points": 15
        },
        {
          "id": "s3",
          "label": "More than 6 months",
          "points": 20
        }
      ],
      "reactions": [
        {
          "maxPoints": 0,
          "text": "Living month to month is tough — and you''re not alone here. Even a small buffer changes everything. Let''s keep going."
        },
        {
          "maxPoints": 8,
          "text": "You''ve already got a cushion — that''s a real head start. Let''s build on it."
        },
        {
          "maxPoints": 15,
          "text": "A solid buffer. You''re ahead of most people. 👏"
        },
        {
          "maxPoints": 20,
          "text": "Six months or more — that''s genuine financial resilience."
        }
      ]
    },
    {
      "id": "q_debt",
      "pillarId": "debt",
      "prompt": "How would you describe your current debts — loans, mobile-money borrowing, credit?",
      "typingMs": 800,
      "options": [
        {
          "id": "d0",
          "label": "Struggling to keep up",
          "points": 0
        },
        {
          "id": "d1",
          "label": "Manageable but heavy",
          "points": 8
        },
        {
          "id": "d2",
          "label": "Comfortably under control",
          "points": 15
        },
        {
          "id": "d3",
          "label": "Little to no debt",
          "points": 20
        }
      ],
      "reactions": [
        {
          "maxPoints": 0,
          "text": "Debt pressure is stressful. Naming it is the first step — we''ll turn this into a plan."
        },
        {
          "maxPoints": 8,
          "text": "Heavy but manageable. Small moves here free up real breathing room."
        },
        {
          "maxPoints": 15,
          "text": "Debt under control — that keeps your options open."
        },
        {
          "maxPoints": 20,
          "text": "Debt-light. That''s a powerful position to grow from."
        }
      ]
    },
    {
      "id": "q_protection",
      "pillarId": "protection",
      "prompt": "What do you have in place to protect your family financially?",
      "typingMs": 850,
      "options": [
        {
          "id": "p0",
          "label": "Nothing yet",
          "points": 0
        },
        {
          "id": "p1",
          "label": "A SACCO or health scheme",
          "points": 8
        },
        {
          "id": "p2",
          "label": "Health cover + one insurance",
          "points": 15
        },
        {
          "id": "p3",
          "label": "Life + health + savings cover",
          "points": 20
        }
      ],
      "reactions": [
        {
          "maxPoints": 0,
          "text": "No cover yet is a common gap — and the one that hurts most when life surprises us."
        },
        {
          "maxPoints": 8,
          "text": "A scheme in place is a real start. One more layer goes a long way."
        },
        {
          "maxPoints": 15,
          "text": "Good protection. Your family has a real safety net."
        },
        {
          "maxPoints": 20,
          "text": "Fully covered — life, health and savings. Excellent."
        }
      ]
    },
    {
      "id": "q_planning",
      "pillarId": "planning",
      "prompt": "Do you have clear financial goals and a plan to reach them?",
      "typingMs": 800,
      "options": [
        {
          "id": "pl0",
          "label": "No plan at all",
          "points": 0
        },
        {
          "id": "pl1",
          "label": "Goals in my head",
          "points": 8
        },
        {
          "id": "pl2",
          "label": "Written-down goals",
          "points": 15
        },
        {
          "id": "pl3",
          "label": "Goals + a plan I track",
          "points": 20
        }
      ],
      "reactions": [
        {
          "maxPoints": 0,
          "text": "No plan yet just means room to grow. A first goal is easier than it sounds."
        },
        {
          "maxPoints": 8,
          "text": "Goals in your head count — writing them down is the multiplier."
        },
        {
          "maxPoints": 15,
          "text": "Written goals — you''re steering, not drifting."
        },
        {
          "maxPoints": 20,
          "text": "Goals plus tracking. That''s how wealth compounds."
        }
      ]
    },
    {
      "id": "q_income",
      "pillarId": "income",
      "prompt": "How stable — and how fast-growing — is your income?",
      "typingMs": 850,
      "options": [
        {
          "id": "i0",
          "label": "Irregular / unstable",
          "points": 0
        },
        {
          "id": "i1",
          "label": "Stable but flat",
          "points": 10
        },
        {
          "id": "i2",
          "label": "Stable and slowly growing",
          "points": 15
        },
        {
          "id": "i3",
          "label": "Multiple growing streams",
          "points": 20
        }
      ],
      "reactions": [
        {
          "maxPoints": 0,
          "text": "Irregular income makes everything harder to plan — smoothing it is a real lever."
        },
        {
          "maxPoints": 10,
          "text": "Stable income is a strong base. Now let''s help it grow."
        },
        {
          "maxPoints": 15,
          "text": "Stable and growing — momentum is on your side."
        },
        {
          "maxPoints": 20,
          "text": "Multiple growing streams. That''s resilience and upside together."
        }
      ]
    }
  ],
  "zones": [
    {
      "id": "risk",
      "name": "At Risk",
      "min": 0,
      "max": 39,
      "message": "You''re carrying real financial risk right now. The good news: a few focused moves can steady things fast. Your plan below starts with the highest-impact one.",
      "color": "#F87171"
    },
    {
      "id": "building",
      "name": "Building",
      "min": 40,
      "max": 74,
      "message": "You''re building a real foundation. A couple of targeted upgrades will move you into the strong zone within a year.",
      "color": "#FBBF24"
    },
    {
      "id": "strong",
      "name": "Strong",
      "min": 75,
      "max": 100,
      "message": "You''re financially strong. Now it''s about protecting and compounding what you''ve built — your plan focuses on the last gaps.",
      "color": "#34D399"
    }
  ],
  "copy": {
    "shareTitle": "My Financial Health Score",
    "shareBody": "I just scored my Financial Health with WealthConnect. Check yours free in 60 seconds 👇",
    "reportHeadline": "Your Financial Health Score",
    "planIntro": "A focused 12-month plan, built from your five pillars — starting with your biggest gap."
  }
}'::jsonb
)
on conflict (id) do update
  set name = excluded.name,
      sector = excluded.sector,
      config = excluded.config;
