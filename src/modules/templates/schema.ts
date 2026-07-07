import { z } from "zod";

/**
 * ============================================================================
 * CONFIG-DRIVEN SCORECARD SCHEMA
 * ============================================================================
 * A "template" is the entire assessment expressed as data: pillars, questions,
 * options + points, micro-reactions, zones, and copy. The scoring engine and
 * the chat flow read ONLY this schema — nothing about "finance" is hardcoded
 * in the engine. To launch a new sector (health, business, ...), author a new
 * template that satisfies this schema and swap it in. See
 * documentation/scoring-templates.md for a step-by-step guide.
 * ============================================================================
 */

/** A scoring pillar. Five pillars, each capped at `max` (20) => 0..100 total. */
export const pillarSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  /** Maximum points this pillar can contribute (20 in the default finance set). */
  max: z.number().int().positive(),
});

/** A selectable answer. `points` are added to the owning question's pillar. */
export const optionSchema = z.object({
  id: z.string(),
  label: z.string(),
  points: z.number().int().min(0),
});

/**
 * A one-line micro-reaction shown after an answer, BEFORE the next question.
 * The reaction is chosen by the chosen option's points: the first reaction
 * (ascending by `maxPoints`) whose `maxPoints >= chosen points` wins. This keeps
 * the empathetic copy in config, never hardcoded in the UI.
 */
export const reactionSchema = z.object({
  maxPoints: z.number().int().min(0),
  text: z.string(),
});

/** A single question. Belongs to exactly one pillar. */
export const questionSchema = z.object({
  id: z.string(),
  pillarId: z.string(),
  prompt: z.string(),
  /** How long the typing indicator shows before this question appears (ms). */
  typingMs: z.number().int().min(0).optional(),
  options: z.array(optionSchema).min(2),
  reactions: z.array(reactionSchema).min(1),
});

/** A score band. Zones must tile 0..100 contiguously. */
export const zoneSchema = z.object({
  id: z.string(),
  name: z.string(),
  min: z.number().int(),
  max: z.number().int(),
  message: z.string(),
  /** Hex colour used on the report + score card (zone semantics). */
  color: z.string(),
});

export const templateSchema = z.object({
  id: z.string(),
  name: z.string(),
  sector: z.string(),
  version: z.number().int().positive(),
  intro: z.object({ title: z.string(), subtitle: z.string() }),
  /** Exactly 5 pillars — the product invariant (0..20 each => 0..100). */
  pillars: z.array(pillarSchema).length(5),
  questions: z.array(questionSchema).min(1),
  zones: z.array(zoneSchema).min(1),
  copy: z.object({
    shareTitle: z.string(),
    shareBody: z.string(),
    reportHeadline: z.string(),
    planIntro: z.string(),
  }),
});

export type Pillar = z.infer<typeof pillarSchema>;
export type AnswerOption = z.infer<typeof optionSchema>;
export type Reaction = z.infer<typeof reactionSchema>;
export type Question = z.infer<typeof questionSchema>;
export type Zone = z.infer<typeof zoneSchema>;
export type Template = z.infer<typeof templateSchema>;

/**
 * Cross-field invariants the zod schema can't express alone. Returns a list of
 * human-readable problems (empty = valid). Used by the loader and by tests so a
 * malformed sector template fails loudly instead of scoring silently wrong.
 */
export function validateTemplateInvariants(t: Template): string[] {
  const errors: string[] = [];
  const pillarIds = new Set(t.pillars.map((p) => p.id));

  for (const q of t.questions) {
    if (!pillarIds.has(q.pillarId)) {
      errors.push(`Question "${q.id}" references unknown pillar "${q.pillarId}".`);
      continue;
    }
    const pillar = t.pillars.find((p) => p.id === q.pillarId)!;
    for (const o of q.options) {
      if (o.points > pillar.max) {
        errors.push(
          `Option "${o.id}" gives ${o.points} pts but pillar "${pillar.id}" max is ${pillar.max}.`,
        );
      }
    }
  }

  // Total achievable points must be exactly 100.
  const totalMax = t.pillars.reduce((s, p) => s + p.max, 0);
  if (totalMax !== 100) {
    errors.push(`Pillar maxima sum to ${totalMax}; expected 100.`);
  }

  // Zones must cover 0..100 with no gaps or overlaps.
  const zones = [...t.zones].sort((a, b) => a.min - b.min);
  if (zones[0].min !== 0) errors.push("Zones must start at 0.");
  if (zones[zones.length - 1].max !== 100) errors.push("Zones must end at 100.");
  for (let i = 1; i < zones.length; i++) {
    if (zones[i].min !== zones[i - 1].max + 1) {
      errors.push(
        `Zone gap/overlap between "${zones[i - 1].id}" (..${zones[i - 1].max}) and "${zones[i].id}" (${zones[i].min}..).`,
      );
    }
  }

  return errors;
}
