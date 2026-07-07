# Authoring a scoring template (new sector)

The scoring engine is generic. To launch a new sector (health, business, …) you
write a **template** that satisfies the schema — you do **not** touch
`src/modules/scoring`.

## The shape

A template is validated by `templateSchema` in
`src/modules/templates/schema.ts`. The canonical example is
`src/modules/templates/finance.ts`. Structure:

```ts
{
  id, name, sector, version,
  intro: { title, subtitle },

  // Exactly 5 pillars. Each `max` is the points cap; the five must sum to 100.
  pillars: [{ id, name, description, max }],

  // One or more questions. Each belongs to one pillar via pillarId.
  questions: [{
    id, pillarId, prompt,
    typingMs?,                          // typing-indicator delay before this question
    options: [{ id, label, points }],   // points added to the pillar; 0..pillar.max
    reactions: [{ maxPoints, text }],   // one-line bubble shown after the answer
  }],

  // Score bands. Must tile 0..100 with no gaps/overlaps.
  zones: [{ id, name, min, max, message, color }],

  copy: { shareTitle, shareBody, reportHeadline, planIntro },
}
```

## Rules the loader enforces (`validateTemplateInvariants`)

- Exactly **5 pillars**, and their `max` values **sum to 100**.
- Every question's `pillarId` references a real pillar.
- No option gives more `points` than its pillar's `max`.
- Zones start at 0, end at 100, and are contiguous (no gaps/overlaps).

If any rule fails, `loadTemplate()` throws with a readable message — a broken
template fails loudly instead of scoring silently wrong. The rules are covered by
`tests/template.test.ts`.

## How scoring uses it

`scoreAssessment(template, answers)` (in `src/modules/scoring/engine.ts`):

1. For each question, add the chosen option's `points` to that question's pillar,
   clamped to the pillar's `max`.
2. Sum the pillar scores → `totalScore` (0..100).
3. Resolve the `zone` whose `[min,max]` contains the total.

## Reactions (the micro-copy between questions)

After an answer, the chat shows a one-line reaction. It's chosen by the chosen
option's points: the first reaction (ascending by `maxPoints`) whose
`maxPoints >= points` wins. Keep the empathetic copy here in the template — the UI
hardcodes none of it (`pickReaction` in the engine).

## Steps to add a sector

1. Copy `finance.ts` → e.g. `health.ts`. Change `id`, `sector`, all copy, the 5
   pillars, questions/options/points, reactions, and zone messages/colours.
2. Keep the invariants (5 pillars summing to 100; contiguous zones).
3. Register it: seed it into storage. For the file store, add it to the seeded
   array in `fileRepo.ts` (or insert a `templates` row for Supabase). Give it a
   distinct `sector` and have the relevant flow load it by id.
4. Add a test asserting `validateTemplateInvariants(yourTemplate)` is empty.

The improvement-plan fallback copy (`FINANCE_TIPS` in
`src/modules/report/plan.ts`) is finance-specific. For a new sector, either add a
matching tips map or rely on the generic per-pillar fallback (derived from each
pillar's `description`). The LLM plan path needs no changes — it reads the gaps
from whatever template is active.
