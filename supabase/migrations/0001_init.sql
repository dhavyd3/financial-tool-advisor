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
  created_at    timestamptz not null default now()
);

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
